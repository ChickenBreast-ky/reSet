import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient();
    
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const resolvedParams = await params;
    const body = await request.json();
    const { custom_name, custom_emoji, success_points, failure_points, is_active, sort_order } = body;

    // First verify the habit belongs to the user
    const { data: existingHabit, error: fetchError } = await supabase
      .from('user_habits')
      .select('user_id')
      .eq('id', resolvedParams.id)
      .single();

    if (fetchError || !existingHabit) {
      return NextResponse.json(
        { error: "Habit not found" },
        { status: 404 }
      );
    }

    if (existingHabit.user_id !== user.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 403 }
      );
    }

    const updateData: any = {};
    if (custom_name !== undefined) updateData.custom_name = custom_name;
    if (custom_emoji !== undefined) updateData.custom_emoji = custom_emoji;
    if (success_points !== undefined) updateData.success_points = success_points;
    if (failure_points !== undefined) updateData.failure_points = failure_points;
    if (is_active !== undefined) updateData.is_active = is_active;
    if (sort_order !== undefined) updateData.sort_order = sort_order;

    const { data: userHabit, error } = await supabase
      .from('user_habits')
      .update(updateData)
      .eq('id', resolvedParams.id)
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
      console.error("Error updating user habit:", error);
      return NextResponse.json(
        { error: "Failed to update user habit" },
        { status: 500 }
      );
    }

    return NextResponse.json({ userHabit });
  } catch (error) {
    console.error("Error in user-habits PUT route:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient();
    
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const resolvedParams = await params;

    // First verify the habit belongs to the user
    const { data: existingHabit, error: fetchError } = await supabase
      .from('user_habits')
      .select('user_id')
      .eq('id', resolvedParams.id)
      .single();

    if (fetchError || !existingHabit) {
      return NextResponse.json(
        { error: "Habit not found" },
        { status: 404 }
      );
    }

    if (existingHabit.user_id !== user.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 403 }
      );
    }

    // Soft delete - set is_active to false instead of actually deleting
    const { error } = await supabase
      .from('user_habits')
      .update({ is_active: false })
      .eq('id', resolvedParams.id);

    if (error) {
      console.error("Error deleting user habit:", error);
      return NextResponse.json(
        { error: "Failed to delete user habit" },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error in user-habits DELETE route:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}