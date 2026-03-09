// src/app/api/verify-payment/route.ts

import { NextResponse } from 'next/server';

function generateOrderId() {
  // Generates BWS- followed by 6 random digits
  const digits = Math.floor(100000 + Math.random() * 900000).toString();
  return `BWS-${digits}`;
}

async function createOrderMock(
  userId: string | null | undefined,
  cartItems: any[],
  deliveryInfo: any,
  total: number,
  reference: string
) {
  if (!cartItems || !deliveryInfo || !total) {
    throw new Error('Transaction metadata is incomplete.');
  }

  const orderId = generateOrderId();

  // This is now a mock function. In a real app, you'd save this to Firestore.
  console.log('--- MOCK ORDER CREATION ---');
  console.log('Order ID:', orderId);
  console.log('User ID:', userId || 'Guest');
  console.log('Reference:', reference);
  console.log('Total:', total);
  console.log('Delivery Info:', deliveryInfo);
  console.log('Cart Items:', cartItems);
  console.log('---------------------------');
  
  return orderId;
}


// The main POST handler for this route
export async function POST(request: Request) {
  const { reference, isDummy, checkoutData } = await request.json();
  const secretKey = process.env.PAYSTACK_SECRET_KEY;

  if (isDummy) {
      try {
        const { userId, cartItems, deliveryInfo, total } = checkoutData;
        const orderId = await createOrderMock(userId, cartItems, deliveryInfo, total, reference);
        return NextResponse.json({ success: true, message: 'Dummy order created successfully!', orderId });
      } catch (error: any) {
        console.error('Dummy order creation failed:', error);
        return NextResponse.json({ error: error.message || 'An internal server error occurred.' }, { status: 500 });
      }
  }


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

    // 2. Extract metadata and create the order (mocked)
    const { metadata } = verifyData.data;
    const { userId, cartItems, deliveryInfo, total } = metadata;

    const orderId = await createOrderMock(userId, cartItems, deliveryInfo, total, reference);

    // 3. Return a success response
    return NextResponse.json({ success: true, message: 'Your order has been placed successfully!', orderId });

  } catch (error: any) {
    console.error('Verification and order creation failed:', error);
    return NextResponse.json({ error: error.message || 'An internal server error occurred.' }, { status: 500 });
  }
}
