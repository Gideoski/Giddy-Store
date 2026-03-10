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
    const info = checkoutData.deliveryInfo;
    const orderData = {
      userId: checkoutData.userId || 'guest',
      email: checkoutData.email,
      customerName: info?.name || 'Guest',
      phoneNumber: info?.phone || 'N/A',
      items: checkoutData.cartItems,
      deliveryAddress: `${info.name}\n${info.address}\n${info.city}, ${info.state}`,
      city: info?.city || '',
      state: info?.state || '',
      streetAddress: info?.address || '',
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
    const info = metadata.deliveryInfo;
    const orderId = generateOrderId();
    const orderData = {
      userId: metadata.userId || 'guest',
      email: verifyData.data.customer.email || metadata.email,
      customerName: info?.name || 'Guest',
      phoneNumber: info?.phone || 'N/A',
      items: metadata.cartItems,
      deliveryAddress: `${info.name}\n${info.address}\n${info.city}, ${info.state}`,
      city: info?.city || '',
      state: info?.state || '',
      streetAddress: info?.address || '',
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
