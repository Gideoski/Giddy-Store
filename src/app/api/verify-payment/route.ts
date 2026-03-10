import { NextResponse } from 'next/server';

function generateOrderId() {
  const digits = Math.floor(100000 + Math.random() * 900000).toString();
  return `BWS-${digits}`;
}

export async function POST(request: Request) {
  const { reference, isDummy, checkoutData } = await request.json();
  const secretKey = process.env.PAYSTACK_SECRET_KEY;

  if (isDummy) {
    const orderId = generateOrderId();
    const orderData = {
      userId: checkoutData.userId || 'guest',
      customerName: checkoutData.deliveryInfo?.name || 'Guest',
      items: checkoutData.cartItems,
      deliveryAddress: `${checkoutData.deliveryInfo.address}, ${checkoutData.deliveryInfo.city}, ${checkoutData.deliveryInfo.state}`,
      totalAmount: checkoutData.total,
      paymentReference: reference,
      status: 'Processing',
      orderDate: new Date().toISOString(),
    };
    return NextResponse.json({ success: true, orderId, orderData });
  }

  if (!secretKey || !reference) {
    return NextResponse.json({ error: 'Missing configuration.' }, { status: 400 });
  }

  try {
    const verifyResponse = await fetch(`https://api.paystack.co/transaction/verify/${reference}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${secretKey}`,
      },
    });

    const verifyData = await verifyResponse.json();

    if (!verifyData.status || verifyData.data.status !== 'success') {
      return NextResponse.json({ error: 'Verification failed.' }, { status: 402 });
    }

    const { metadata } = verifyData.data;
    const orderId = generateOrderId();
    const orderData = {
      userId: metadata.userId || 'guest',
      customerName: metadata.deliveryInfo?.name || 'Guest',
      items: metadata.cartItems,
      deliveryAddress: `${metadata.deliveryInfo.address}, ${metadata.deliveryInfo.city}, ${metadata.deliveryInfo.state}`,
      totalAmount: metadata.total,
      paymentReference: reference,
      status: 'Processing',
      orderDate: new Date().toISOString(),
    };

    return NextResponse.json({ success: true, orderId, orderData });

  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
