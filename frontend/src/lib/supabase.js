import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.REACT_APP_SUPABASE_URL || 'your-supabase-url'
const supabaseKey = process.env.REACT_APP_SUPABASE_ANON_KEY || 'your-supabase-anon-key'

export const supabase = createClient(supabaseUrl, supabaseKey)

// Database functions for poll history
export const pollHistoryService = {
  // Save poll to database
  async savePoll(pollData) {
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

      if (error) throw error
      return data[0]
    } catch (error) {
      console.error('Error saving poll:', error)
      throw error
    }
  },

  // Get all poll history
  async getPollHistory() {
    try {
      const { data, error } = await supabase
        .from('poll_history')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      return data || []
    } catch (error) {
      console.error('Error fetching poll history:', error)
      throw error
    }
  },

  // Get poll by ID
  async getPollById(id) {
    try {
      const { data, error } = await supabase
        .from('poll_history')
        .select('*')
        .eq('id', id)
        .single()

      if (error) throw error
      return data
    } catch (error) {
      console.error('Error fetching poll:', error)
      throw error
    }
  }
}
