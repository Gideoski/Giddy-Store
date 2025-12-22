// src/app/api/verify-payment/route.ts

import { NextResponse } from 'next/server';
import { initializeApp, getApp, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { firebaseConfig } from '@/firebase/config';

// Initialize Firebase Admin SDK
// This is necessary for server-side operations.
const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT
  ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)
  : undefined;

if (!getApps().length) {
  initializeApp({
    credential: serviceAccount ? require('firebase-admin').credential.cert(serviceAccount) : undefined,
    databaseURL: `https://${firebaseConfig.projectId}.firebaseio.com`,
  });
}

const db = getFirestore();

// The main POST handler for this route
export async function POST(request: Request) {
  const { reference } = await request.json();
  const secretKey = process.env.PAYSTACK_SECRET_KEY;

  if (!secretKey || !reference) {
    return NextResponse.json({ error: 'Missing secret key or payment reference.' }, { status: 400 });
  }

  try {
    // 1. Verify the transaction with Paystack
    const verifyResponse = await fetch(`https://api.paystack.co/transaction/verify/${reference}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${secretKey}`,
      },
    });

    const verifyData = await verifyResponse.json();

    if (!verifyData.status || verifyData.data.status !== 'success') {
      return NextResponse.json({ error: 'Payment verification failed.' }, { status: 402 });
    }

    // 2. Extract metadata and create the order in Firestore
    const { metadata } = verifyData.data;
    const { userId, cartItems, deliveryInfo, total } = metadata;

    if (!userId || !cartItems || !deliveryInfo || !total) {
      return NextResponse.json({ error: 'Transaction metadata is incomplete.' }, { status: 400 });
    }

    const orderRef = db.collection(`users/${userId}/orders`).doc();
    const batch = db.batch();

    // Create the main order document
    batch.set(orderRef, {
      userId: userId,
      orderDate: new Date(),
      totalAmount: total,
      deliveryAddress: `${deliveryInfo.address}, ${deliveryInfo.city}, ${deliveryInfo.state}`,
      status: 'Processing',
      paymentReference: reference,
    });

    // Create documents for each item in the order
    for (const item of cartItems) {
      const itemRef = orderRef.collection('orderItems').doc();
      batch.set(itemRef, {
        orderId: orderRef.id,
        productId: item.id,
        productName: item.name,
        unitPrice: item.price,
        quantity: item.quantity,
      });
    }

    // Commit all writes to Firestore
    await batch.commit();

    // 3. Return a success response
    return NextResponse.json({ success: true, message: 'Your order has been placed successfully!', orderId: orderRef.id });

  } catch (error: any) {
    console.error('Verification and order creation failed:', error);
    return NextResponse.json({ error: error.message || 'An internal server error occurred.' }, { status: 500 });
  }
}
