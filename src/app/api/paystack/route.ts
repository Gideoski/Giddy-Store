// src/app/api/paystack/route.ts
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const { email, total, deliveryInfo, cartItems, userId } = await request.json();
  const secretKey = process.env.PAYSTACK_SECRET_KEY;

  if (!secretKey || secretKey === 'your_paystack_secret_key_here') {
    return NextResponse.json(
      { error: 'Paystack secret key is not configured or is invalid. Please check your .env file.' },
      { status: 500 }
    );
  }
  
  if (!email || !total || !cartItems) {
     return NextResponse.json(
      { error: 'Missing required checkout data.' },
      { status: 400 }
    );
  }

  try {
    const paystackResponse = await fetch('https://api.paystack.co/transaction/initialize', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${secretKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email,
        amount: Math.round(total * 100), // Amount in kobo
        callback_url: `${request.headers.get('origin')}/verify-payment`,
        metadata: {
          cartItems,
          deliveryInfo,
          userId: userId || 'guest',
          total,
        },
      }),
    });

    const data = await paystackResponse.json();
    
    if (!data.status) {
      throw new Error(data.message || 'Failed to initialize transaction with Paystack.');
    }

    return NextResponse.json({ authorization_url: data.data.authorization_url });
  } catch (error: any) {
    console.error('Paystack initialization error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
