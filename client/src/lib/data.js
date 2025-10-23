import { supabase } from './supabase'

const useSupabase = !!supabase

// Helpers
async function apiGet(path){
  const res = await fetch(path)
  if(!res.ok) throw new Error(`GET ${path} failed`)
  return res.json()
}
async function apiPost(path, body){
  const res = await fetch(path,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)})
  if(!res.ok) throw new Error(`POST ${path} failed`)
  return res.json()
}

// Auth-aware user id for ownership
async function getUserId(){
  if(!useSupabase) return null
  const { data } = await supabase.auth.getUser()
  return data?.user?.id || null
}

// Clients
export async function getClients(){
  if(useSupabase){
    const { data, error } = await supabase.from('clients').select('*').order('id', { ascending: true })
    if(error) throw error
    return data
  }
  return apiGet('/api/clients')
}

export async function addClient(payload){
  if(useSupabase){
    const userId = await getUserId()
    const { data, error } = await supabase.from('clients').insert([{...payload, user_id: userId}]).select().single()
    if(error) throw error
    return data
  }
  return apiPost('/api/clients', payload)
}

// Aircrafts
export async function getAircrafts(){
  if(useSupabase){
    const { data, error } = await supabase.from('aircrafts').select('*').order('id', { ascending: true })
    if(error) throw error
    return data
  }
  return apiGet('/api/aircrafts')
}

export async function addAircraft(payload){
  if(useSupabase){
    const userId = await getUserId()
    const { data, error } = await supabase.from('aircrafts').insert([{...payload, user_id: userId}]).select().single()
    if(error) throw error
    return data
  }
  return apiPost('/api/aircrafts', payload)
}

// Airports
export async function getAirports(){
  if(useSupabase){
    const { data, error } = await supabase.from('airports').select('*').order('id', { ascending: true })
    if(error) throw error
    return data
  }
  return apiGet('/api/airports')
}

export async function addAirport(payload){
  if(useSupabase){
    const userId = await getUserId()
    const { data, error } = await supabase.from('airports').insert([{...payload, user_id: userId}]).select().single()
    if(error) throw error
    return data
  }
  return apiPost('/api/airports', payload)
}

// Salesforce Leads
export async function getLeads(){
  if(useSupabase){
    const { data, error } = await supabase.from('salesforce_leads').select('*').order('id', { ascending: false })
    if(error) throw error
    return data
  }
  return apiGet('/api/leads')
}

export async function submitSalesforceLead(html){
  if(useSupabase){
    const userId = await getUserId()
    const { data, error } = await supabase.from('salesforce_leads').insert([{html, user_id: userId}]).select().single()
    if(error) throw error
    return data
  }
  return apiPost('/api/leads/salesforce', { html })
}

export async function deleteLead(id){
  if(useSupabase){
    const { error } = await supabase.from('salesforce_leads').delete().eq('id', id)
    if(error) throw error
    return { success: true }
  }
  const res = await fetch(`/api/leads/${id}`, { method: 'DELETE' })
  if(!res.ok) throw new Error(`DELETE /api/leads/${id} failed`)
  return { success: true }
}
