import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    // Create Supabase client with SERVICE ROLE KEY - bypasses RLS
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    )

    const { action, data } = await req.json()

    let result;

    switch (action) {
      case 'create':
        const { data: insertData, error: insertError } = await supabaseAdmin
          .from('pipelines')
          .insert(data)
          .select()
          .single()
        
        if (insertError) throw insertError
        result = insertData
        break

      case 'update':
        const { id, ...updates } = data
        const { data: updateData, error: updateError } = await supabaseAdmin
          .from('pipelines')
          .update(updates)
          .eq('id', id)
          .select()
          .single()
        
        if (updateError) throw updateError
        result = updateData
        break

      case 'delete':
        const { error: deleteError } = await supabaseAdmin
          .from('pipelines')
          .delete()
          .eq('id', data.id)
        
        if (deleteError) throw deleteError
        result = { success: true }
        break

      case 'list':
        const { data: listData, error: listError } = await supabaseAdmin
          .from('pipelines')
          .select('*')
          .eq('freelancer_id', data.freelancer_id)
          .order('created_at', { ascending: false })
        
        if (listError) throw listError
        result = listData
        break

      default:
        throw new Error('Invalid action')
    }

    return new Response(
      JSON.stringify(result),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200 
      }
    )

  } catch (error) {
    console.error('Error:', error)
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400 
      }
    )
  }
})
