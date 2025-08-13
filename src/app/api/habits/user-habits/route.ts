import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { TablesInsert } from "@/lib/supabase/types";

export async function GET() {
  try {
    const supabase = await createClient();
    
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get user habits with template information
    const { data: userHabits, error } = await supabase
      .from('user_habits')
      .select(`
        *,
        template:habit_templates!user_habits_template_id_fkey (
          id,
          name,
          emoji,
          category,
          description
        )
      `)
      .eq('user_id', user.id)
      .eq('is_active', true)
      .order('sort_order');

    if (error) {
      console.error("Error fetching user habits:", error);
      return NextResponse.json(
        { error: "Failed to fetch user habits" },
        { status: 500 }
      );
    }

    return NextResponse.json({ userHabits });
  } catch (error) {
    console.error("Error in user-habits GET route:", error);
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
    const { template_id, custom_name, custom_emoji, success_points, failure_points, sort_order } = body;
    
    console.log("POST /api/habits/user-habits - Request body:", body);
    console.log("User ID:", user.id);

    if (!template_id || success_points === undefined || failure_points === undefined) {
      return NextResponse.json(
        { error: "Missing required fields: template_id, success_points, and failure_points are required" },
        { status: 400 }
      );
    }

    // Ensure user exists in user_points table
    const { data: existingUser } = await supabase
      .from('user_points')
      .select('user_id')
      .eq('user_id', user.id)
      .maybeSingle();

    if (!existingUser) {
      console.log("Creating new user in user_points table:", user.id);
      const { error: userCreationError } = await supabase
        .from('user_points')
        .insert({
          user_id: user.id,
          balance: 100,
          total_earned: 100,
          total_spent: 0
        });

      if (userCreationError) {
        console.error("Error creating user:", userCreationError);
        return NextResponse.json(
          { error: "Failed to create user", details: userCreationError.message },
          { status: 500 }
        );
      }
    }

    const newUserHabit: TablesInsert<'user_habits'> = {
      user_id: user.id,
      template_id,
      custom_name: custom_name || null,
      custom_emoji: custom_emoji || null,
      success_points,
      failure_points,
      sort_order: sort_order || 0
    };

    const { data: userHabit, error } = await supabase
      .from('user_habits')
      .insert(newUserHabit)
      .select(`
        *,
        template:habit_templates!user_habits_template_id_fkey (
          id,
          name,
          emoji,
          category,
          description
        )
      `)
      .single();

    if (error) {
      console.error("Error creating user habit:", error);
      return NextResponse.json(
        { 
          error: "Failed to create user habit",
          details: error.message,
          code: error.code 
        },
        { status: 500 }
      );
    }

    return NextResponse.json({ userHabit });
  } catch (error) {
    console.error("Error in user-habits POST route:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}