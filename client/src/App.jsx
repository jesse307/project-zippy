import React, { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'
import { getClients, addClient, getAircrafts, addAircraft as addAircraftRow, getAirports, addAirport as addAirportRow, getLeads, submitSalesforceLead, deleteLead } from './lib/data'
import { Plane, Users, MapPin, FileText, BookOpen, LogOut, Menu, Search, Plus, TrendingUp, ArrowRight, Zap, CheckCircle, XCircle, AlertCircle, Trash2 } from 'lucide-react'

function Sidebar({ active, onChange, isOpen, setIsOpen }) {
  const tabs = [
    { name: 'Dashboard', icon: Plane },
    { name: 'Leads', icon: Zap },
    { name: 'Clients', icon: Users },
    { name: 'Research', icon: Search },
    { name: 'Quotes', icon: FileText },
    { name: 'Design Notes', icon: BookOpen }
  ]

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      <nav className={`
        fixed lg:static inset-y-0 left-0 z-50
        w-72 bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900
        border-r border-slate-700/50
        transform transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="p-6 border-b border-slate-700/50">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-cyan-500/30">
              <Plane className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-white to-cyan-200 bg-clip-text text-transparent">
                Work A Trip
              </h1>
              <p className="text-xs text-slate-400 font-medium">Charter Operations</p>
            </div>
          </div>
        </div>

        <div className="p-4 flex flex-col gap-2">
          {tabs.map(tab => {
            const Icon = tab.icon
            const isActive = active === tab.name
            return (
              <button
                key={tab.name}
                className={`
                  group relative flex items-center gap-3 py-3.5 px-4 rounded-xl
                  transition-all duration-200 font-medium
                  ${isActive
                    ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-lg shadow-cyan-500/30'
                    : 'text-slate-300 hover:bg-slate-700/50 hover:text-white'
                  }
                `}
                onClick={() => {
                  onChange(tab.name)
                  setIsOpen(false)
                }}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-cyan-400'} transition-colors`} />
                <span>{tab.name}</span>
                {isActive && (
                  <div className="absolute right-3 w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
                )}
              </button>
            )
          })}
        </div>

        <div className="absolute bottom-6 left-4 right-4 p-4 bg-gradient-to-br from-cyan-500/10 to-blue-600/10 border border-cyan-500/20 rounded-xl">
          <p className="text-xs text-slate-400 mb-1">Need help?</p>
          <p className="text-sm text-white font-semibold">Contact Support</p>
        </div>
      </nav>
    </>
  )
}

function AuthBar({ session }){
  const [email,setEmail]=useState('')
  const [password,setPassword]=useState('')
  const [loading,setLoading]=useState(false)
  const signedIn=!!session

  const signIn = async ()=>{
    if(!supabase){ alert('Supabase env not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.'); return }
    setLoading(true)
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if(error){ alert(error.message) }
    setLoading(false)
  }

  const signUp = async ()=>{
    if(!supabase){ alert('Supabase env not configured.'); return }
    setLoading(true)
    const { error } = await supabase.auth.signUp({ email, password })
    if(error){ alert(error.message) } else { alert('Check your email to confirm your account.') }
    setLoading(false)
  }

  const signOut= async ()=>{ await supabase?.auth.signOut() }

  return (
    <div className="bg-white/80 backdrop-blur-xl border-b border-slate-200/60 px-6 py-4 sticky top-0 z-30">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${signedIn ? 'bg-green-500 animate-pulse' : 'bg-slate-400'}`} />
            <span className="text-sm font-semibold text-slate-700">
              {signedIn ? 'Authenticated' : 'Guest Mode'}
            </span>
          </div>
        </div>

        {signedIn ? (
          <button
            onClick={signOut}
            className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-red-50 rounded-xl transition-all text-sm font-medium text-slate-700 hover:text-red-600 group"
          >
            <LogOut className="w-4 h-4 group-hover:text-red-600 transition-colors" />
            Sign out
          </button>
        ) : (
          <div className="flex items-center gap-3 flex-wrap">
            <input
              placeholder="Email"
              value={email}
              onChange={e=>setEmail(e.target.value)}
              className="px-4 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-all outline-none bg-white"
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={e=>setPassword(e.target.value)}
              className="px-4 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-all outline-none bg-white"
            />
            <button
              onClick={signIn}
              disabled={loading}
              className="px-5 py-2 bg-slate-700 text-white rounded-xl text-sm font-semibold hover:bg-slate-800 transition-all disabled:opacity-50"
            >
              {loading ? 'Loading...' : 'Sign in'}
            </button>
            <button
              onClick={signUp}
              disabled={loading}
              className="px-5 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-xl text-sm font-semibold hover:from-cyan-700 hover:to-blue-700 transition-all shadow-lg shadow-cyan-500/30 disabled:opacity-50"
            >
              Sign up
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

function Dashboard() {
  return (
    <div className="p-8">
      <div className="mb-10">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-slate-900 via-cyan-900 to-slate-800 bg-clip-text text-transparent mb-3">
          Charter Ops Dashboard
        </h1>
        <p className="text-slate-600 text-lg">Overview of your charter operations</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <div className="group relative bg-white rounded-2xl p-6 border border-slate-200 hover:border-cyan-300 hover:shadow-2xl hover:shadow-cyan-500/20 transition-all duration-300 hover:-translate-y-1 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-cyan-50/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          <div className="relative">
            <div className="flex items-start justify-between mb-5">
              <div className="p-3.5 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl shadow-lg shadow-cyan-500/40 group-hover:scale-110 transition-transform duration-300">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div className="flex items-center gap-1.5 text-sm font-semibold text-green-600 bg-green-50 px-2.5 py-1 rounded-lg">
                <TrendingUp className="w-4 h-4" />
                <span>+12%</span>
              </div>
            </div>
            <p className="text-4xl font-bold text-slate-900 mb-2">24</p>
            <p className="text-sm font-semibold text-slate-700 mb-1">Active Clients</p>
            <p className="text-xs text-slate-500">In your database</p>
          </div>
        </div>

        <div className="group relative bg-white rounded-2xl p-6 border border-slate-200 hover:border-blue-300 hover:shadow-2xl hover:shadow-blue-500/20 transition-all duration-300 hover:-translate-y-1 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          <div className="relative">
            <div className="flex items-start justify-between mb-5">
              <div className="p-3.5 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg shadow-blue-500/40 group-hover:scale-110 transition-transform duration-300">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <div className="flex items-center gap-1.5 text-sm font-semibold text-green-600 bg-green-50 px-2.5 py-1 rounded-lg">
                <TrendingUp className="w-4 h-4" />
                <span>+8</span>
              </div>
            </div>
            <p className="text-4xl font-bold text-slate-900 mb-2">42</p>
            <p className="text-sm font-semibold text-slate-700 mb-1">Pending Quotes</p>
            <p className="text-xs text-slate-500">Awaiting response</p>
          </div>
        </div>

        <div className="group relative bg-white rounded-2xl p-6 border border-slate-200 hover:border-purple-300 hover:shadow-2xl hover:shadow-purple-500/20 transition-all duration-300 hover:-translate-y-1 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-50/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          <div className="relative">
            <div className="flex items-start justify-between mb-5">
              <div className="p-3.5 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl shadow-lg shadow-purple-500/40 group-hover:scale-110 transition-transform duration-300">
                <Plane className="w-6 h-6 text-white" />
              </div>
              <div className="flex items-center gap-1.5 text-sm font-semibold text-green-600 bg-green-50 px-2.5 py-1 rounded-lg">
                <TrendingUp className="w-4 h-4" />
                <span>+3</span>
              </div>
            </div>
            <p className="text-4xl font-bold text-slate-900 mb-2">156</p>
            <p className="text-sm font-semibold text-slate-700 mb-1">Aircraft Database</p>
            <p className="text-xs text-slate-500">Available for charter</p>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-7 border border-slate-200 shadow-sm hover:shadow-xl transition-all">
          <h3 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Search className="w-5 h-5 text-cyan-600" />
            Quick Research
          </h3>
          <p className="text-slate-600 mb-4">Search airports, aircraft types, or client information</p>
          <input
            className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-all outline-none bg-slate-50/50"
            placeholder="Search by ICAO, tail number, or client name..."
          />
        </div>

        <div className="bg-gradient-to-br from-cyan-500 to-blue-600 rounded-2xl p-7 text-white shadow-xl shadow-cyan-500/30 hover:shadow-2xl hover:shadow-cyan-500/40 transition-all cursor-pointer group">
          <h3 className="text-xl font-bold mb-2 flex items-center gap-2">
            <Plus className="w-5 h-5" />
            New Quote
          </h3>
          <p className="text-cyan-50 mb-4">Generate a new flight quote for your client</p>
          <button className="flex items-center gap-2 text-sm font-semibold bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg transition-all group-hover:gap-3">
            Get Started <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  )
}

function Clients(){
  const [clients, setClients] = useState([])
  const [form, setForm] = useState({name:'',contact:'',notes:''})

  useEffect(()=>{getClients().then(setClients).catch(console.error)},[])

  const add=async ()=>{
    try{
      const j=await addClient(form)
      setClients(c=>[...c,j])
      setForm({name:'',contact:'',notes:''})
    }catch(e){ alert(e.message) }
  }

  return (
    <div className="p-8">
      <div className="mb-10">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-slate-900 via-cyan-900 to-slate-800 bg-clip-text text-transparent mb-3">
          Client Management
        </h1>
        <p className="text-slate-600 text-lg">Manage your charter clients</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Add Client Form */}
        <div className="bg-white rounded-2xl p-7 border border-slate-200 shadow-sm hover:shadow-xl transition-all">
          <h3 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-2">
            <Plus className="w-6 h-6 text-cyan-600" />
            New Client
          </h3>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Client Name</label>
              <input
                className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-all outline-none bg-slate-50/50"
                placeholder="John Smith"
                value={form.name}
                onChange={e=>setForm({...form,name:e.target.value})}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Contact Info</label>
              <input
                className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-all outline-none bg-slate-50/50"
                placeholder="john@example.com or +1 555-0100"
                value={form.contact}
                onChange={e=>setForm({...form,contact:e.target.value})}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Notes</label>
              <textarea
                className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-all outline-none bg-slate-50/50 min-h-[100px]"
                placeholder="Special requirements, preferences, etc."
                value={form.notes}
                onChange={e=>setForm({...form,notes:e.target.value})}
              />
            </div>

            <button
              className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 text-white font-semibold py-3.5 px-4 rounded-xl hover:from-cyan-700 hover:to-blue-700 transition-all shadow-lg shadow-cyan-500/30 hover:shadow-xl hover:shadow-cyan-500/40"
              onClick={add}
            >
              Add Client
            </button>
          </div>
        </div>

        {/* Client List */}
        <div className="bg-white rounded-2xl p-7 border border-slate-200 shadow-sm hover:shadow-xl transition-all">
          <h3 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-2">
            <Users className="w-6 h-6 text-cyan-600" />
            Client List ({clients.length})
          </h3>

          <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
            {clients.length === 0 ? (
              <div className="text-center py-12 text-slate-400">
                <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>No clients yet. Add your first client to get started!</p>
              </div>
            ) : (
              clients.map(c => (
                <div key={c.id} className="p-5 bg-gradient-to-r from-slate-50 to-cyan-50/30 rounded-xl border border-slate-200 hover:border-cyan-300 hover:shadow-lg transition-all cursor-pointer group">
                  <div className="flex items-start justify-between mb-2">
                    <h4 className="font-bold text-slate-900 text-lg">{c.name}</h4>
                    <span className="text-xs font-semibold bg-cyan-100 text-cyan-800 px-2.5 py-1 rounded-lg">Active</span>
                  </div>
                  <p className="text-sm text-slate-600 mb-2 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-cyan-500 rounded-full" />
                    {c.contact}
                  </p>
                  {c.notes && (
                    <p className="text-xs text-slate-500 mt-2 pt-2 border-t border-slate-200">{c.notes}</p>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function Research(){
  const [aircrafts,setAircrafts]=useState([])
  const [aircraftForm,setAircraftForm]=useState({type:'',regs:'',speed_kts:''})
  const [airports,setAirports]=useState([])
  const [airportForm,setAirportForm]=useState({icao:'',name:'',city:''})

  useEffect(()=>{
    getAircrafts().then(setAircrafts).catch(console.error)
    getAirports().then(setAirports).catch(console.error)
  },[])

  const addAircraft=async ()=>{
    try{
      const json = await addAircraftRow(aircraftForm)
      setAircrafts(a=>[...a,json])
      setAircraftForm({type:'',regs:'',speed_kts:''})
    }catch(e){ alert(e.message) }
  }

  const addAirport=async ()=>{
    try{
      const json = await addAirportRow(airportForm)
      setAirports(a=>[...a,json])
      setAirportForm({icao:'',name:'',city:''})
    }catch(e){ alert(e.message) }
  }

  return (
    <div className="p-8">
      <div className="mb-10">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-slate-900 via-cyan-900 to-slate-800 bg-clip-text text-transparent mb-3">
          Research Database
        </h1>
        <p className="text-slate-600 text-lg">Aircraft and airport information</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {/* Aircraft Section */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-7 border border-slate-200 shadow-sm hover:shadow-xl transition-all">
            <h3 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-2">
              <Plane className="w-6 h-6 text-blue-600" />
              Aircraft Database
            </h3>

            <div className="space-y-4 mb-6">
              <input
                className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none bg-slate-50/50"
                placeholder="Aircraft Type (e.g., Gulfstream G650)"
                value={aircraftForm.type}
                onChange={e=>setAircraftForm({...aircraftForm,type:e.target.value})}
              />
              <input
                className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none bg-slate-50/50"
                placeholder="Registration (e.g., N123AB)"
                value={aircraftForm.regs}
                onChange={e=>setAircraftForm({...aircraftForm,regs:e.target.value})}
              />
              <input
                className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none bg-slate-50/50"
                placeholder="Cruise Speed (kts)"
                value={aircraftForm.speed_kts}
                onChange={e=>setAircraftForm({...aircraftForm,speed_kts:e.target.value})}
              />
              <button
                className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold py-3.5 px-4 rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all shadow-lg shadow-blue-500/30"
                onClick={addAircraft}
              >
                Add Aircraft
              </button>
            </div>

            <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2">
              {aircrafts.length === 0 ? (
                <div className="text-center py-8 text-slate-400">
                  <Plane className="w-10 h-10 mx-auto mb-2 opacity-30" />
                  <p className="text-sm">No aircraft in database</p>
                </div>
              ) : (
                aircrafts.map(a => (
                  <div key={a.id} className="p-4 bg-gradient-to-r from-slate-50 to-blue-50/30 rounded-xl border border-slate-200 hover:border-blue-300 hover:shadow-md transition-all">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-bold text-slate-900">{a.type}</p>
                        <p className="text-sm text-slate-600">{a.regs}</p>
                      </div>
                      <span className="text-xs font-semibold bg-blue-100 text-blue-800 px-3 py-1.5 rounded-lg">
                        {a.speed_kts} kts
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Airport Section */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-7 border border-slate-200 shadow-sm hover:shadow-xl transition-all">
            <h3 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-2">
              <MapPin className="w-6 h-6 text-green-600" />
              Airport Database
            </h3>

            <div className="space-y-4 mb-6">
              <input
                className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all outline-none bg-slate-50/50"
                placeholder="ICAO Code (e.g., KJFK)"
                value={airportForm.icao}
                onChange={e=>setAirportForm({...airportForm,icao:e.target.value})}
              />
              <input
                className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all outline-none bg-slate-50/50"
                placeholder="Airport Name"
                value={airportForm.name}
                onChange={e=>setAirportForm({...airportForm,name:e.target.value})}
              />
              <input
                className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all outline-none bg-slate-50/50"
                placeholder="City"
                value={airportForm.city}
                onChange={e=>setAirportForm({...airportForm,city:e.target.value})}
              />
              <button
                className="w-full bg-gradient-to-r from-green-600 to-green-700 text-white font-semibold py-3.5 px-4 rounded-xl hover:from-green-700 hover:to-green-800 transition-all shadow-lg shadow-green-500/30"
                onClick={addAirport}
              >
                Add Airport
              </button>
            </div>

            <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2">
              {airports.length === 0 ? (
                <div className="text-center py-8 text-slate-400">
                  <MapPin className="w-10 h-10 mx-auto mb-2 opacity-30" />
                  <p className="text-sm">No airports in database</p>
                </div>
              ) : (
                airports.map(ap => (
                  <div key={ap.id} className="p-4 bg-gradient-to-r from-slate-50 to-green-50/30 rounded-xl border border-slate-200 hover:border-green-300 hover:shadow-md transition-all">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-slate-900">{ap.icao}</span>
                      <span className="text-xs font-semibold bg-green-100 text-green-800 px-3 py-1.5 rounded-lg">
                        Active
                      </span>
                    </div>
                    <p className="text-sm text-slate-600">{ap.name}</p>
                    <p className="text-xs text-slate-500 mt-1">{ap.city}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function Quotes() {
  return (
    <div className="p-8">
      <div className="mb-10">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-slate-900 via-cyan-900 to-slate-800 bg-clip-text text-transparent mb-3">
          Quote Generator
        </h1>
        <p className="text-slate-600 text-lg">Create professional flight quotes for clients</p>
      </div>

      <div className="max-w-3xl">
        <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm hover:shadow-xl transition-all">
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">From Airport</label>
                <input
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-all outline-none bg-slate-50/50"
                  placeholder="KJFK - New York JFK"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">To Airport</label>
                <input
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-all outline-none bg-slate-50/50"
                  placeholder="KLAX - Los Angeles"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Aircraft Type</label>
              <select className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-all outline-none bg-slate-50/50">
                <option>Select aircraft type...</option>
                <option>Light Jet - Citation CJ3+</option>
                <option>Mid-Size - Gulfstream G280</option>
                <option>Heavy Jet - Global 6000</option>
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Passengers</label>
                <input
                  type="number"
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-all outline-none bg-slate-50/50"
                  placeholder="4"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Date</label>
                <input
                  type="date"
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-all outline-none bg-slate-50/50"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Additional Notes</label>
              <textarea
                className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-all outline-none bg-slate-50/50 min-h-[100px]"
                placeholder="Special requirements, catering, ground transportation, etc."
              />
            </div>

            <button className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 text-white font-semibold py-4 px-4 rounded-xl hover:from-cyan-700 hover:to-blue-700 transition-all shadow-lg shadow-cyan-500/30 hover:shadow-xl hover:shadow-cyan-500/40 flex items-center justify-center gap-2 text-lg">
              <FileText className="w-5 h-5" />
              Generate Quote
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function Leads(){
  const [leads, setLeads] = useState([])
  const [htmlInput, setHtmlInput] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [selectedLead, setSelectedLead] = useState(null)

  useEffect(() => {
    getLeads().then(setLeads).catch(console.error)
  }, [])

  const handleSubmit = async () => {
    if (!htmlInput.trim()) {
      alert('Please paste Salesforce HTML')
      return
    }

    setSubmitting(true)
    try {
      const newLead = await submitSalesforceLead(htmlInput)
      setLeads([newLead, ...leads])
      setHtmlInput('')
      setSelectedLead(newLead)
      alert('Lead parsed successfully!')
    } catch (error) {
      alert('Error parsing lead: ' + error.message)
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this lead?')) return

    try {
      await deleteLead(id)
      setLeads(leads.filter(l => l.id !== id))
      if (selectedLead?.id === id) setSelectedLead(null)
    } catch (error) {
      alert('Error deleting lead: ' + error.message)
    }
  }

  const getPriorityColor = (priority) => {
    switch(priority) {
      case 'high': return { bg: 'from-red-500 to-red-600', badge: 'bg-red-100 text-red-800', border: 'border-red-300' }
      case 'medium': return { bg: 'from-orange-500 to-orange-600', badge: 'bg-orange-100 text-orange-800', border: 'border-orange-300' }
      case 'low': return { bg: 'from-blue-500 to-blue-600', badge: 'bg-blue-100 text-blue-800', border: 'border-blue-300' }
      default: return { bg: 'from-slate-500 to-slate-600', badge: 'bg-slate-100 text-slate-800', border: 'border-slate-300' }
    }
  }

  return (
    <div className="p-8">
      <div className="mb-10">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-slate-900 via-cyan-900 to-slate-800 bg-clip-text text-transparent mb-3">
          Salesforce Lead Analysis
        </h1>
        <p className="text-slate-600 text-lg">Parse and analyze leads from Salesforce</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {/* Submit HTML Panel */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-7 border border-slate-200 shadow-sm hover:shadow-xl transition-all">
            <h3 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-2">
              <Zap className="w-6 h-6 text-yellow-600" />
              Submit Salesforce HTML
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2.5">
                  Paste HTML from Salesforce Lead Page
                </label>
                <textarea
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all outline-none bg-slate-50/50 min-h-[200px] font-mono text-sm"
                  placeholder="<html>...</html>"
                  value={htmlInput}
                  onChange={e => setHtmlInput(e.target.value)}
                />
              </div>

              <button
                className="w-full bg-gradient-to-r from-yellow-600 to-yellow-700 text-white font-semibold py-3.5 px-4 rounded-xl hover:from-yellow-700 hover:to-yellow-800 transition-all shadow-lg shadow-yellow-500/30 hover:shadow-xl hover:shadow-yellow-500/40 disabled:opacity-50"
                onClick={handleSubmit}
                disabled={submitting || !htmlInput.trim()}
              >
                {submitting ? 'Parsing...' : 'Parse & Analyze Lead'}
              </button>
            </div>
          </div>

          {/* Leads List */}
          <div className="bg-white rounded-2xl p-7 border border-slate-200 shadow-sm">
            <h3 className="text-2xl font-bold text-slate-900 mb-6">
              Recent Leads ({leads.length})
            </h3>

            <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
              {leads.length === 0 ? (
                <div className="text-center py-12 text-slate-400">
                  <Zap className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p>No leads yet. Submit your first Salesforce lead above!</p>
                </div>
              ) : (
                leads.map(lead => {
                  const colors = getPriorityColor(lead.analysis?.priority)
                  return (
                    <div
                      key={lead.id}
                      className={`p-4 bg-gradient-to-r from-slate-50 to-cyan-50/30 rounded-xl border ${colors.border} hover:shadow-lg transition-all cursor-pointer group relative ${selectedLead?.id === lead.id ? 'ring-2 ring-cyan-500' : ''}`}
                      onClick={() => setSelectedLead(lead)}
                    >
                      <button
                        onClick={(e) => { e.stopPropagation(); handleDelete(lead.id); }}
                        className="absolute top-3 right-3 p-1.5 hover:bg-red-100 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </button>

                      <div className="flex items-start justify-between mb-2 mr-8">
                        <div>
                          <h4 className="font-bold text-slate-900">{lead.fields?.name || 'Unknown'}</h4>
                          <p className="text-sm text-slate-600">{lead.fields?.company || 'No company'}</p>
                        </div>
                        <span className={`text-xs font-semibold ${colors.badge} px-2.5 py-1 rounded-lg uppercase`}>
                          {lead.analysis?.priority || 'low'}
                        </span>
                      </div>

                      <div className="flex items-center gap-4 text-xs text-slate-500">
                        <span>Score: {lead.analysis?.score || 0}/100</span>
                        <span>•</span>
                        <span>{new Date(lead.parsedAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </div>
        </div>

        {/* Lead Details Panel */}
        <div className="space-y-6">
          {selectedLead ? (
            <>
              {/* Lead Header */}
              <div className={`bg-white rounded-2xl p-7 border ${getPriorityColor(selectedLead.analysis?.priority).border} shadow-sm`}>
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h2 className="text-3xl font-bold text-slate-900 mb-1">
                      {selectedLead.fields?.name || 'Unknown Lead'}
                    </h2>
                    <p className="text-lg text-slate-600">{selectedLead.fields?.company}</p>
                  </div>
                  <div className={`p-4 bg-gradient-to-br ${getPriorityColor(selectedLead.analysis?.priority).bg} rounded-xl shadow-lg`}>
                    <Zap className="w-8 h-8 text-white" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mt-6">
                  <div>
                    <p className="text-sm text-slate-500 mb-1">Priority</p>
                    <p className={`text-lg font-bold uppercase ${selectedLead.analysis?.priority === 'high' ? 'text-red-600' : selectedLead.analysis?.priority === 'medium' ? 'text-orange-600' : 'text-blue-600'}`}>
                      {selectedLead.analysis?.priority || 'low'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500 mb-1">Score</p>
                    <p className="text-lg font-bold text-slate-900">{selectedLead.analysis?.score || 0}/100</p>
                  </div>
                </div>
              </div>

              {/* Contact Info */}
              <div className="bg-white rounded-2xl p-7 border border-slate-200 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900 mb-4">Contact Information</h3>
                <div className="space-y-3">
                  {selectedLead.fields?.email && (
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 bg-cyan-500 rounded-full mt-2" />
                      <div>
                        <p className="text-sm text-slate-500">Email</p>
                        <p className="text-slate-900 font-medium">{selectedLead.fields.email}</p>
                      </div>
                    </div>
                  )}
                  {selectedLead.fields?.phone && (
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mt-2" />
                      <div>
                        <p className="text-sm text-slate-500">Phone</p>
                        <p className="text-slate-900 font-medium">{selectedLead.fields.phone}</p>
                      </div>
                    </div>
                  )}
                  {selectedLead.fields?.title && (
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 bg-purple-500 rounded-full mt-2" />
                      <div>
                        <p className="text-sm text-slate-500">Title</p>
                        <p className="text-slate-900 font-medium">{selectedLead.fields.title}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Analysis & Insights */}
              <div className="bg-gradient-to-br from-cyan-50 to-blue-50 rounded-2xl p-7 border border-cyan-200">
                <h3 className="text-xl font-bold text-slate-900 mb-4">AI Insights</h3>
                <div className="space-y-2">
                  {selectedLead.analysis?.insights?.map((insight, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-slate-700">{insight}</p>
                    </div>
                  ))}
                  {selectedLead.analysis?.flags?.map((flag, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-orange-600 mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-slate-700">{flag}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Next Steps */}
              <div className="bg-white rounded-2xl p-7 border border-slate-200 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900 mb-4">Recommended Next Steps</h3>
                <ol className="space-y-3">
                  {selectedLead.analysis?.nextSteps?.map((step, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <span className="flex-shrink-0 w-6 h-6 bg-gradient-to-br from-cyan-500 to-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
                        {i + 1}
                      </span>
                      <p className="text-slate-700 pt-0.5">{step}</p>
                    </li>
                  ))}
                </ol>
              </div>
            </>
          ) : (
            <div className="bg-white rounded-2xl p-12 border border-slate-200 text-center">
              <Zap className="w-16 h-16 mx-auto mb-4 text-slate-300" />
              <h3 className="text-xl font-bold text-slate-900 mb-2">No Lead Selected</h3>
              <p className="text-slate-600">Submit a new lead or select one from the list to view details</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function DesignNotes(){
  return (
    <div className="p-8">
      <div className="mb-10">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-slate-900 via-cyan-900 to-slate-800 bg-clip-text text-transparent mb-3">
          Aviation Design Notes
        </h1>
        <p className="text-slate-600 text-lg">Design principles for charter operations software</p>
      </div>

      <div className="max-w-4xl space-y-6">
        <div className="bg-white rounded-2xl p-7 border border-slate-200 shadow-sm">
          <h3 className="text-xl font-bold text-slate-900 mb-4">Design Philosophy</h3>
          <p className="text-slate-700 leading-relaxed mb-4">
            Clean, professional, and data-forward UI optimized for charter operations. The interface uses a sophisticated color palette with muted navy, cyan accents, and clear visual hierarchy.
          </p>
        </div>

        <div className="bg-gradient-to-br from-cyan-50 to-blue-50 rounded-2xl p-7 border border-cyan-200">
          <h3 className="text-xl font-bold text-slate-900 mb-4">Key Considerations</h3>
          <ul className="space-y-3">
            <li className="flex items-start gap-3">
              <div className="w-2 h-2 bg-cyan-500 rounded-full mt-2" />
              <span className="text-slate-700"><strong>Search & Filters:</strong> Prominent search capabilities for tail numbers, cities, and client names</span>
            </li>
            <li className="flex items-start gap-3">
              <div className="w-2 h-2 bg-blue-500 rounded-full mt-2" />
              <span className="text-slate-700"><strong>Quick Actions:</strong> Cards for recent activity and quick actions like booking, quotes, and viewing flight legs</span>
            </li>
            <li className="flex items-start gap-3">
              <div className="w-2 h-2 bg-purple-500 rounded-full mt-2" />
              <span className="text-slate-700"><strong>Responsive Design:</strong> Mobile-first approach optimized for wide desktop screens used by operations teams</span>
            </li>
            <li className="flex items-start gap-3">
              <div className="w-2 h-2 bg-green-500 rounded-full mt-2" />
              <span className="text-slate-700"><strong>Color Conventions:</strong> Green for available, amber for pending, red for critical/unavailable states</span>
            </li>
          </ul>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl p-6 border border-slate-200">
            <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center mb-4">
              <Plane className="w-6 h-6 text-white" />
            </div>
            <h4 className="font-bold text-slate-900 mb-2">Typography</h4>
            <p className="text-sm text-slate-600">Monospace for technical data, clean sans-serif for UI elements</p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center mb-4">
              <FileText className="w-6 h-6 text-white" />
            </div>
            <h4 className="font-bold text-slate-900 mb-2">Data Display</h4>
            <p className="text-sm text-slate-600">Tabular views for manifests and flight information</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function App() {
  const [active, setActive] = useState('Dashboard')
  const [session, setSession] = useState(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(()=>{
    let sub
    if(supabase){
      supabase.auth.getSession().then(({ data })=> setSession(data.session))
      sub = supabase.auth.onAuthStateChange((_evt, sess)=> setSession(sess))
    }
    return ()=>{ sub?.data?.subscription?.unsubscribe?.() }
  },[])

  return (
    <div className="flex h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-100">
      <Sidebar active={active} onChange={setActive} isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />

      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile menu button */}
        <div className="lg:hidden bg-white/80 backdrop-blur-xl border-b border-slate-200/60 px-4 py-3 flex items-center justify-between sticky top-0 z-20">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 hover:bg-slate-100 rounded-xl transition-colors"
          >
            <Menu className="w-6 h-6 text-slate-700" />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-lg flex items-center justify-center">
              <Plane className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-slate-900">Work A Trip</span>
          </div>
          <div className="w-10" />
        </div>

        <AuthBar session={session} />

        <main className="flex-1 overflow-auto">
          {(!supabase || session) ? (
            <>
              {active === 'Dashboard' && <Dashboard />}
              {active === 'Leads' && <Leads />}
              {active === 'Clients' && <Clients />}
              {active === 'Research' && <Research />}
              {active === 'Quotes' && <Quotes />}
              {active === 'Design Notes' && <DesignNotes />}
            </>
          ) : (
            <div className="p-8">
              <div className="max-w-2xl mx-auto bg-white rounded-2xl p-12 border border-slate-200 shadow-xl text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-cyan-500/30">
                  <Plane className="w-8 h-8 text-white" />
                </div>
                <h2 className="text-3xl font-bold text-slate-900 mb-3">Authentication Required</h2>
                <p className="text-slate-600 text-lg">Please sign in above to access your charter operations dashboard.</p>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
