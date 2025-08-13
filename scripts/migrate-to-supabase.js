#!/usr/bin/env node

/**
 * Migration script to transfer data from Prisma SQLite to Supabase PostgreSQL
 * 
 * This script:
 * 1. Reads existing users and daily_records from Prisma
 * 2. Creates corresponding records in Supabase
 * 3. Sets up default habits for existing users
 * 4. Migrates daily_records to the new habit system
 */

const { PrismaClient } = require('@prisma/client');
const { createClient } = require('@supabase/supabase-js');
require('dotenv/config');

const prisma = new PrismaClient();
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

// Default habits to create for existing users (matching current system)
const DEFAULT_HABITS = [
  {
    template_name: '금주',
    success_points: 1.0,
    failure_points: -2.0
  },
  {
    template_name: '게임 절제', 
    success_points: 1.0,
    failure_points: -1.0
  },
  {
    template_name: '과식 방지',
    success_points: 1.0, 
    failure_points: -1.0
  }
];

async function main() {
  console.log('🚀 Starting migration from Prisma to Supabase...\n');

  try {
    // Step 1: Get all users from Prisma
    console.log('📊 Fetching users from Prisma...');
    const prismaUsers = await prisma.user.findMany({
      include: {
        dailyRecords: true
      }
    });
    console.log(`Found ${prismaUsers.length} users in Prisma database\n`);

    // Step 2: Get habit templates from Supabase
    console.log('📚 Fetching habit templates from Supabase...');
    const { data: habitTemplates, error: templatesError } = await supabase
      .from('habit_templates')
      .select('*');
    
    if (templatesError) {
      throw new Error(`Failed to fetch habit templates: ${templatesError.message}`);
    }
    console.log(`Found ${habitTemplates.length} habit templates\n`);

    // Step 3: Process each user
    for (const user of prismaUsers) {
      console.log(`👤 Processing user: ${user.email}`);
      
      // 3a. Create user_profile
      console.log('  📝 Creating user profile...');
      const { data: profile, error: profileError } = await supabase
        .from('user_profiles')
        .upsert({
          user_id: user.id,
          display_name: user.name,
          username: user.email.split('@')[0], // Use email prefix as username
        }, {
          onConflict: 'user_id'
        })
        .select()
        .single();

      if (profileError && profileError.code !== '23505') { // Ignore duplicate key errors
        console.error(`  ❌ Error creating profile: ${profileError.message}`);
        continue;
      }

      // 3b. Create user_points record
      console.log('  💰 Creating user points...');
      const { error: pointsError } = await supabase
        .from('user_points')
        .upsert({
          user_id: user.id,
          balance: 100, // Give new users 100 points to start
          total_earned: user.totalPoints + 100,
          total_spent: 0
        }, {
          onConflict: 'user_id'
        });

      if (pointsError && pointsError.code !== '23505') {
        console.error(`  ❌ Error creating points: ${pointsError.message}`);
        continue;
      }

      // 3c. Create default user habits
      console.log('  🎯 Creating default habits...');
      const userHabits = [];
      
      for (const defaultHabit of DEFAULT_HABITS) {
        const template = habitTemplates.find(t => t.name === defaultHabit.template_name);
        if (!template) {
          console.error(`  ❌ Template not found: ${defaultHabit.template_name}`);
          continue;
        }

        const { data: userHabit, error: habitError } = await supabase
          .from('user_habits')
          .upsert({
            user_id: user.id,
            template_id: template.id,
            success_points: defaultHabit.success_points,
            failure_points: defaultHabit.failure_points,
            sort_order: userHabits.length
          }, {
            onConflict: 'user_id,template_id'
          })
          .select()
          .single();

        if (habitError && habitError.code !== '23505') {
          console.error(`  ❌ Error creating habit: ${habitError.message}`);
          continue;
        }

        if (userHabit) {
          userHabits.push({
            ...userHabit,
            template_name: template.name
          });
        }
      }

      console.log(`  ✅ Created ${userHabits.length} habits`);

      // 3d. Migrate daily records
      console.log(`  📅 Migrating ${user.dailyRecords.length} daily records...`);
      
      for (const record of user.dailyRecords) {
        const recordDate = new Date(record.date).toISOString().split('T')[0];
        
        // Create habit record for each habit based on the old boolean fields
        const habitMappings = [
          { template_name: '금주', completed: record.noAlcohol },
          { template_name: '게임 절제', completed: record.noGaming },
          { template_name: '과식 방지', completed: record.noOvereating }
        ];

        for (const mapping of habitMappings) {
          const userHabit = userHabits.find(h => h.template_name === mapping.template_name);
          if (!userHabit) continue;

          const { error: recordError } = await supabase
            .from('daily_habit_records')
            .upsert({
              user_id: user.id,
              user_habit_id: userHabit.id,
              date: recordDate,
              completed: mapping.completed,
              is_retroactive: false,
              recorded_at: record.createdAt,
              notes: record.memo || null
            }, {
              onConflict: 'user_id,user_habit_id,date'
            });

          if (recordError && recordError.code !== '23505') {
            console.error(`  ❌ Error creating daily record: ${recordError.message}`);
          }
        }
      }

      console.log(`  ✅ User ${user.email} migration completed\n`);
    }

    console.log('🎉 Migration completed successfully!');
    console.log('\n📊 Migration Summary:');
    console.log(`   Users processed: ${prismaUsers.length}`);
    console.log(`   Total daily records migrated: ${prismaUsers.reduce((sum, u) => sum + u.dailyRecords.length, 0)}`);
    console.log('\n⚠️  Next steps:');
    console.log('   1. Test the new system thoroughly');
    console.log('   2. Update your application to use Supabase instead of Prisma');
    console.log('   3. Backup the old SQLite database before removing it');

  } catch (error) {
    console.error('💥 Migration failed:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Run the migration
if (require.main === module) {
  main();
}

module.exports = { main };