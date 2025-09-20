const { createClient } = require('@supabase/supabase-js')
const dotenv = require("dotenv");
dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL || 'your-supabase-url'
const supabaseKey = process.env.SUPABASE_SERVICE_KEY || 'your-supabase-service-key'

console.log('🔍 Checking Supabase configuration...')
console.log('SUPABASE_URL:', supabaseUrl ? 'Set' : 'Not set')
console.log('SUPABASE_SERVICE_KEY:', supabaseKey ? 'Set' : 'Not set')

// Only create Supabase client if we have valid credentials
let supabase = null
if (supabaseUrl !== 'your-supabase-url' && supabaseKey !== 'your-supabase-service-key' && supabaseUrl && supabaseKey) {
  try {
    supabase = createClient(supabaseUrl, supabaseKey)
    console.log('✅ Supabase client initialized successfully')
  } catch (error) {
    console.log('❌ Failed to initialize Supabase client:', error.message)
    supabase = null
  }
} else {
  console.log('⚠️  Supabase not configured - poll history will not be persisted')
  console.log('📝 Please check SUPABASE_SETUP.md for configuration instructions')
}

// Database functions for poll history
const pollHistoryService = {
  // Save poll to database
  async savePoll(pollData) {
    if (!supabase) {
      console.log('⚠️  Supabase not configured - poll not saved to database')
      return Promise.resolve(null)
    }
    
    console.log('💾 Attempting to save poll to database...')
    console.log('Poll data:', {
      question: pollData.question,
      optionsCount: pollData.options?.length || 0,
      timeLimit: pollData.timeLimit,
      totalVotes: pollData.totalVotes || 0,
      createdAt: pollData.createdAt,
      endedAt: pollData.endedAt
    })
    
    try {
      const { data, error } = await supabase
        .from('poll_history')
        .insert([
          {
            question: pollData.question,
            options: pollData.options,
            results: pollData.results,
            time_limit: pollData.timeLimit,
            total_votes: pollData.totalVotes || 0,
            created_at: pollData.createdAt || new Date().toISOString(),
            ended_at: pollData.endedAt || new Date().toISOString(),
          }
        ])
        .select()

      if (error) {
        console.error('❌ Supabase error saving poll:', error.message)
        console.error('Error details:', error)
        return Promise.resolve(null)
      }
      
      console.log('✅ Poll saved successfully to database:', data[0])
      return data[0]
    } catch (error) {
      console.error('❌ Error saving poll:', error.message)
      return Promise.resolve(null)
    }
  },

  // Get all poll history
  async getPollHistory() {
    if (!supabase) {
      console.log('Supabase not configured - returning empty poll history')
      return Promise.resolve([])
    }
    
    try {
      const { data, error } = await supabase
        .from('poll_history')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Supabase error fetching poll history:', error.message)
        return Promise.resolve([])
      }
      
      console.log('📚 Fetched poll history from database:', data?.length || 0, 'polls')
      if (data && data.length > 0) {
        console.log('📋 First poll data structure:', {
          id: data[0].id,
          question: data[0].question,
          created_at: data[0].created_at,
          ended_at: data[0].ended_at,
          options: data[0].options?.length || 0
        })
      }
      
      return data || []
    } catch (error) {
      console.error('Error fetching poll history:', error.message)
      return Promise.resolve([])
    }
  },

  // Get poll by ID
  async getPollById(id) {
    if (!supabase) {
      console.log('Supabase not configured - cannot fetch poll by ID')
      return Promise.resolve(null)
    }
    
    try {
      const { data, error } = await supabase
        .from('poll_history')
        .select('*')
        .eq('id', id)
        .single()

      if (error) {
        console.error('Supabase error fetching poll by ID:', error.message)
        return Promise.resolve(null)
      }
      return data
    } catch (error) {
      console.error('Error fetching poll by ID:', error.message)
      return Promise.resolve(null)
    }
  }
}

module.exports = { supabase, pollHistoryService }
