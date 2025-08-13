import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase = await createClient();
    
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get user points
    const { data: userPoints, error: pointsError } = await supabase
      .from('user_points')
      .select('*')
      .eq('user_id', user.id)
      .single();

    if (pointsError && pointsError.code !== 'PGRST116') { // PGRST116 is "not found"
      console.error("Error fetching user points:", pointsError);
      return NextResponse.json(
        { error: "Failed to fetch user points" },
        { status: 500 }
      );
    }

    // Get recent transactions
    const { data: transactions, error: transactionsError } = await supabase
      .from('point_transactions')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(10);

    if (transactionsError) {
      console.error("Error fetching transactions:", transactionsError);
      return NextResponse.json(
        { error: "Failed to fetch transactions" },
        { status: 500 }
      );
    }

    // Initialize user points if they don't exist
    const points = userPoints || {
      balance: 0,
      total_earned: 0,
      total_spent: 0
    };

    // Calculate level based on total earned points
    const level = Math.floor((points.total_earned || 0) / 100) + 1;
    const nextLevelThreshold = level * 100;

    return NextResponse.json({
      points: {
        ...points,
        level,
        nextLevelThreshold
      },
      transactions: transactions || []
    });
  } catch (error) {
    console.error("Error in points GET route:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}