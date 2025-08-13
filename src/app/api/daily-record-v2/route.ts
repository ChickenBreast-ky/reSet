import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { TablesInsert } from "@/lib/supabase/types";

export async function GET(request: Request) {
  try {
    const supabase = await createClient();
    
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date') || new Date().toISOString().split('T')[0];

    // Get daily records for the specific date
    const { data: records, error } = await supabase
      .from('daily_habit_records')
      .select(`
        *,
        user_habit:user_habits!daily_habit_records_user_habit_id_fkey (
          *,
          template:habit_templates!user_habits_template_id_fkey (
            id,
            name,
            emoji,
            category
          )
        )
      `)
      .eq('user_id', user.id)
      .eq('date', date);

    if (error) {
      console.error("Error fetching daily records:", error);
      return NextResponse.json(
        { error: "Failed to fetch daily records" },
        { status: 500 }
      );
    }

    return NextResponse.json({ records, date });
  } catch (error) {
    console.error("Error in daily-record-v2 GET route:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { date, habits, totalScore, isRetroactive } = body;

    if (!date || !habits) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // First, get user's active habits to verify
    const { data: userHabits, error: habitsError } = await supabase
      .from('user_habits')
      .select('id, success_points, failure_points')
      .eq('user_id', user.id)
      .eq('is_active', true);

    if (habitsError) {
      console.error("Error fetching user habits:", habitsError);
      return NextResponse.json(
        { error: "Failed to fetch user habits" },
        { status: 500 }
      );
    }

    // Calculate actual total score based on habits
    let calculatedScore = 0;
    const recordsToUpsert: TablesInsert<'daily_habit_records'>[] = [];

    for (const userHabit of userHabits) {
      const isCompleted = habits[userHabit.id] || false;
      const points = isCompleted ? userHabit.success_points : userHabit.failure_points;
      calculatedScore += points;

      recordsToUpsert.push({
        user_id: user.id,
        user_habit_id: userHabit.id,
        date,
        completed: isCompleted,
        is_retroactive: isRetroactive || false,
        recorded_at: new Date().toISOString()
      });
    }

    // Delete existing records for this date first
    const { error: deleteError } = await supabase
      .from('daily_habit_records')
      .delete()
      .eq('user_id', user.id)
      .eq('date', date);

    if (deleteError) {
      console.error("Error deleting existing records:", deleteError);
      return NextResponse.json(
        { error: "Failed to update records" },
        { status: 500 }
      );
    }

    // Insert new records
    const { data: newRecords, error: insertError } = await supabase
      .from('daily_habit_records')
      .insert(recordsToUpsert)
      .select(`
        *,
        user_habit:user_habits!daily_habit_records_user_habit_id_fkey (
          *,
          template:habit_templates!user_habits_template_id_fkey (
            id,
            name,
            emoji,
            category
          )
        )
      `);

    if (insertError) {
      console.error("Error inserting records:", insertError);
      return NextResponse.json(
        { error: "Failed to save records" },
        { status: 500 }
      );
    }

    // Create point transaction if points are earned
    if (calculatedScore !== 0) {
      const transactionData: TablesInsert<'point_transactions'> = {
        user_id: user.id,
        amount: Math.abs(calculatedScore),
        type: calculatedScore > 0 ? 'earned' : 'spent',
        reason: calculatedScore > 0 ? 'habit_completion' : 'habit_penalty',
        metadata: {
          date,
          habits: Object.keys(habits).length,
          isRetroactive: isRetroactive || false
        }
      };

      const { error: transactionError } = await supabase
        .from('point_transactions')
        .insert(transactionData);

      if (transactionError) {
        console.error("Error creating point transaction:", transactionError);
        // Don't fail the whole request for transaction logging issues
      }

      // Update user points
      const { data: currentPoints } = await supabase
        .from('user_points')
        .select('*')
        .eq('user_id', user.id)
        .single();

      const updateData = {
        balance: (currentPoints?.balance || 0) + calculatedScore,
        total_earned: (currentPoints?.total_earned || 0) + (calculatedScore > 0 ? calculatedScore : 0),
        total_spent: (currentPoints?.total_spent || 0) + (calculatedScore < 0 ? Math.abs(calculatedScore) : 0)
      };

      const { error: pointsError } = await supabase
        .from('user_points')
        .upsert({
          user_id: user.id,
          ...updateData
        });

      if (pointsError) {
        console.error("Error updating user points:", pointsError);
        // Don't fail the whole request for points update issues
      }
    }

    return NextResponse.json({ 
      records: newRecords,
      totalScore: calculatedScore,
      date
    });
  } catch (error) {
    console.error("Error in daily-record-v2 POST route:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}