import { NextResponse } from 'next/server';
import { supabase } from '../../../lib/supabase';

export async function POST(request) { 
  console.log('Deposit API called');
  try {
    console.log('Deposit API called');
    const body = await request.json();
    const { phoneNumber, currency, amount, userId } = body;

    // insert into deposit_attempts table
    const {data:deposit, error:depositError} = await supabase
      .from('deposit_attempts')
      .insert({
        user_id: userId,
        phone_number: phoneNumber,
        amount: amount,
        currency: currency,
        source_reference: null // Will be updated after EcoCash response
      })
      .select()
      .single();

    if(depositError){
      console.error('Failed to initiate deposit:', depositError);
      return NextResponse.json({error: 'Failed to insert into deposit_attempts table'}, {status: 500});
    }

    const sourceReference = deposit.id;

    console.log(sourceReference);

    // Prepare EcoCash API request
    const ecoCashPayload = {
      customerMsisdn: phoneNumber,
      amount: amount,
      reason: `Deposit to ChangeMoney - ${currency}`,
      currency: currency,
      sourceReference: sourceReference
    };
    // Make request to EcoCash API
    const ecoCashResponse = await fetch(
      `${process.env.ECOCASH_BASE_URL}api/v2/payment/instant/c2b/sandbox`,
      {
        method: 'POST',
        headers: {
          'X-API-KEY': process.env.ECOCASH_API_KEY,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(ecoCashPayload)
      }
    );

    

    if (!ecoCashResponse.ok) {
      console.error('EcoCash API Error:', ecoCashResponse);
      const ecoCashData = await ecoCashResponse.json();
      // Extract specific error message from EcoCash response
      let errorMessage = 'Payment processing failed';
      if (ecoCashData.customerMsisdn) {
        errorMessage = ecoCashData.customerMsisdn;
      } else if (ecoCashData.message) {
        errorMessage = ecoCashData.message;
      } else if (ecoCashData.error) {
        errorMessage = ecoCashData.error;
      }
      
      return NextResponse.json(
        { 
          error: errorMessage,
          details: ecoCashData
        },
        { status: 400 }
      );
    }

    // Get the EcoCash response data
    const ecoCashData = await ecoCashResponse.json();
    
    // Update the deposit attempt with the source reference from EcoCash response
    const { error: updateError } = await supabase
      .from('deposit_attempts')
      .update({ 
        source_reference: ecoCashData.sourceReference || sourceReference,
        eco_cash_response: ecoCashData
      })
      .eq('id', deposit.id);

    if (updateError) {
      console.error('Error updating deposit attempt with source reference:', updateError);
      // Don't fail the request since the payment was initiated successfully
    }

    // Return success response
    return NextResponse.json({
      success: true,
      message: 'Payment request initiated check your phone and enter your pin',
      sourceReference: sourceReference
    });

  } catch (error) {
    console.error('Deposit API Error:', error);
    return NextResponse.json(
      { 
        error: 'Internal server error',
        details: error.message 
      },
      { status: 500 }
    );
  }
}

// Handle unsupported methods
export async function GET() {
  return NextResponse.json(
    { error: 'Method not allowed' },
    { status: 405 }
  );
}

export async function PUT() {
  return NextResponse.json(
    { error: 'Method not allowed' },
    { status: 405 }
  );
}

export async function DELETE() {
  return NextResponse.json(
    { error: 'Method not allowed' },
    { status: 405 }
  );
}
