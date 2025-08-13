import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { TablesInsert } from "@/lib/supabase/types";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { targetDate, accessMethod, cost } = body;

    if (!targetDate || !accessMethod) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Check if user has already accessed this date
    const { data: existingAccess } = await supabase
      .from('retroactive_access_logs')
      .select('*')
      .eq('user_id', user.id)
      .eq('target_date', targetDate)
      .single();

    if (existingAccess) {
      return NextResponse.json({
        allowed: true,
        message: "Already accessed",
        cost: 0
      });
    }

    // Calculate days difference
    const today = new Date();
    const target = new Date(targetDate);
    const diffTime = today.getTime() - target.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    // Check if it's within allowed retroactive range (3 days)
    if (diffDays < 0 || diffDays > 3) {
      return NextResponse.json(
        { error: "Date is outside retroactive range" },
        { status: 400 }
      );
    }

    // Calculate cost based on days back (50, 100, 200)
    let calculatedCost = 0;
    if (accessMethod === 'points') {
      calculatedCost = diffDays === 1 ? 50 : diffDays === 2 ? 100 : 200;
      
      // Check if user has enough points
      const { data: userPoints } = await supabase
        .from('user_points')
        .select('*')
        .eq('user_id', user.id)
        .single();

      const currentBalance = userPoints?.balance || 0;
      if (currentBalance < calculatedCost) {
        return NextResponse.json(
          { error: "Insufficient points" },
          { status: 400 }
        );
      }

      // Deduct points
      const { error: pointsError } = await supabase
        .from('user_points')
        .update({ 
          balance: currentBalance - calculatedCost,
          total_spent: (userPoints?.total_spent || 0) + calculatedCost
        })
        .eq('user_id', user.id);

      if (pointsError) {
        console.error("Error deducting points:", pointsError);
        return NextResponse.json(
          { error: "Failed to deduct points" },
          { status: 500 }
        );
      }

      // Create transaction record
      const transactionData: TablesInsert<'point_transactions'> = {
        user_id: user.id,
        amount: calculatedCost,
        type: 'spent',
        reason: 'retroactive_access',
        metadata: {
          targetDate,
          daysBack: diffDays
        }
      };

      const { error: transactionError } = await supabase
        .from('point_transactions')
        .insert(transactionData);

      if (transactionError) {
        console.error("Error creating transaction:", transactionError);
        // Don't fail the request for logging issues
      }
    }

    // Log the retroactive access
    const accessLogData: TablesInsert<'retroactive_access_logs'> = {
      user_id: user.id,
      target_date: targetDate,
      access_method: accessMethod,
      cost: calculatedCost,
      metadata: {
        daysBack: diffDays,
        accessGrantedAt: new Date().toISOString()
      }
    };

    const { error: logError } = await supabase
      .from('retroactive_access_logs')
      .insert(accessLogData);

    if (logError) {
      console.error("Error logging retroactive access:", logError);
      return NextResponse.json(
        { error: "Failed to log access" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      allowed: true,
      cost: calculatedCost,
      daysBack: diffDays,
      method: accessMethod
    });
  } catch (error) {
    console.error("Error in retroactive POST route:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}