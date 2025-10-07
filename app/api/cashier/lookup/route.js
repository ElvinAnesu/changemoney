import { NextResponse } from 'next/server';
import { supabase } from '../../../lib/supabase';


export async function POST(request) {
    try{
        const body = await request.json();
        const { sourceReference, sourceMobileNumber } = body;

        console.log("ref:", sourceReference, "mobile:", sourceMobileNumber);

        const ecoCashResponse = await fetch(
            `${process.env.ECOCASH_BASE_URL}/api/v1/transaction/c2b/status/sandbox`,
            {                             
                method: 'POST',
                headers:{
                    'X-API-KEY': process.env.ECOCASH_API_KEY,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    sourceMobileNumber: sourceMobileNumber,
                    sourceReference: sourceReference
                    
                })
            }
        );

        if(!ecoCashResponse.ok){
            // ecoCashData = await ecoCashResponse.json();
            console.log(ecoCashResponse);
            return NextResponse.json({error: "not completed"}, {status: 400});
        }

        const ecoCashData = await ecoCashResponse.json();
        
        // If transaction is successful, update user balance and deposit attempt status
        if (ecoCashData.status === 'SUCCESS') {
            try {
                // Get the deposit attempt record to get user_id and amount
                const { data: depositAttempt, error: depositError } = await supabase
                    .from('deposit_attempts')
                    .select('user_id, amount, currency')
                    .eq('source_reference', sourceReference)
                    .single();

                if (depositError || !depositAttempt) {
                    console.error('Error fetching deposit attempt:', depositError);
                    return NextResponse.json({error: 'Deposit attempt not found'}, {status: 404});
                }

                // Update user balance based on currency
                let usdAmount = 0;
                let zigAmount = 0;
                
                if (depositAttempt.currency === 'USD') {
                    usdAmount = parseFloat(depositAttempt.amount);
                } else if (depositAttempt.currency === 'ZWG') {
                    zigAmount = parseFloat(depositAttempt.amount);
                }

                // Update user balance using the existing function
                const { error: balanceError } = await supabase.rpc('update_user_balance', {
                    user_id: depositAttempt.user_id,
                    usd_amount: usdAmount,
                    zig_amount: zigAmount
                });

                if (balanceError) {
                    console.error('Error updating user balance:', balanceError);
                    return NextResponse.json({error: 'Failed to update user balance'}, {status: 500});
                }

                // Update deposit attempt status to success
                const { error: statusError } = await supabase
                    .from('deposit_attempts')
                    .update({ 
                        status: 'success',
                        eco_cash_response: ecoCashData,
                        updated_at: new Date().toISOString()
                    })
                    .eq('source_reference', sourceReference);

                if (statusError) {
                    console.error('Error updating deposit attempt status:', statusError);
                    // Don't fail the request since balance was already updated
                }

                console.log('Balance updated successfully for user:', depositAttempt.user_id);
                
            } catch (error) {
                console.error('Error processing successful transaction:', error);
                return NextResponse.json({error: 'Failed to process successful transaction'}, {status: 500});
            }
        }
        
        return NextResponse.json({success: true, data: ecoCashData});

    }catch(error){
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
  