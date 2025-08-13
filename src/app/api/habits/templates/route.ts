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

    const { data: templates, error } = await supabase
      .from('habit_templates')
      .select('*')
      .eq('is_active', true)
      .order('category, name');

    if (error) {
      console.error("Error fetching habit templates:", error);
      return NextResponse.json(
        { error: "Failed to fetch habit templates" },
        { status: 500 }
      );
    }

    // Group by category
    const groupedTemplates = templates.reduce((acc: any, template) => {
      if (!acc[template.category]) {
        acc[template.category] = [];
      }
      acc[template.category].push(template);
      return acc;
    }, {});

    return NextResponse.json({
      templates: groupedTemplates,
      total: templates.length
    });
  } catch (error) {
    console.error("Error in habits/templates route:", error);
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
    const { name, emoji, category, description, default_success_points, default_failure_points, is_active } = body;

    if (!name || !category) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const newTemplate: TablesInsert<'habit_templates'> = {
      name,
      emoji: emoji || null,
      category,
      description: description || null,
      default_success_points: default_success_points || 1.0,
      default_failure_points: default_failure_points || -0.5,
      is_active: is_active !== undefined ? is_active : true
    };

    const { data: template, error } = await supabase
      .from('habit_templates')
      .insert(newTemplate)
      .select()
      .single();

    if (error) {
      console.error("Error creating habit template:", error);
      return NextResponse.json(
        { error: "Failed to create habit template" },
        { status: 500 }
      );
    }

    return NextResponse.json({ template });
  } catch (error) {
    console.error("Error in templates POST route:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}