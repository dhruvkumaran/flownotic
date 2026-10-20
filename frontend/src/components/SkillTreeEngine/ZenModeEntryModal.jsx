import React, { useState, useEffect } from 'react';
import { Search, Map, Network, Workflow, Clock, LayoutTemplate } from 'lucide-react';
import api from '../../api/axios';

export default function ZenModeEntryModal({ isDarkMode, onMapCreated, onMapImported }) {
  const [basicMaps, setBasicMaps] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchingMaps, setFetchingMaps] = useState(true);

  useEffect(() => {
    const fetchMaps = async () => {
      try {
        const response = await api.get('/api/maps/basic');
        setBasicMaps(response.data);
      } catch (error) {
        console.error("Error fetching basic maps:", error);
      } finally {
        setFetchingMaps(false);
      }
    };
    fetchMaps();
  }, []);

  const handleCreateNew = async (type) => {
    setLoading(true);
    try {
      const response = await api.post('/api/maps/zen/new', { map_type: type });
      onMapCreated(response.data.id, response.data);
    } catch (error) {
      console.error("Failed to create new zen map", error);
    } finally {
      setLoading(false);
    }
  };

  const handleImport = async (mapId) => {
    setLoading(true);
    try {
      const response = await api.get(`/api/skill-trees/${mapId}`);
      await api.put(`/api/skill-trees/${mapId}`, {
        ...response.data,
        engine_mode: 'zen'
      });
      onMapImported(mapId, response.data);
    } catch (error) {
      console.error("Failed to import map", error);
    } finally {
      setLoading(false);
    }
  };

  const mapTypes = [
    { title: 'Skill Tree', icon: <Network className="w-6 h-6 text-indigo-400" /> },
    { title: 'Roadmap', icon: <Map className="w-6 h-6 text-emerald-400" /> },
    { title: 'Project Flow', icon: <Workflow className="w-6 h-6 text-amber-400" /> },
    { title: 'Timeline', icon: <Clock className="w-6 h-6 text-rose-400" /> },
  ];

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className={`w-full max-w-4xl p-8 rounded-2xl shadow-2xl ${isDarkMode ? 'bg-slate-900 text-white' : 'bg-white text-slate-900'} border ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-500 to-cyan-400">Choose the Builder Preferences</h2>
          <p className="text-slate-500 dark:text-slate-400 mt-2">customize the choices according to the preferences you want</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          {/* Create New Section */}
          <div className="flex flex-col space-y-4">
            <h3 className="text-xl font-semibold flex items-center gap-2">
              <LayoutTemplate className="w-5 h-5 text-indigo-500" /> Create New
            </h3>
            <div className="grid grid-cols-2 gap-4">
              {mapTypes.map((type) => (
                <button
                  key={type.title}
                  onClick={() => handleCreateNew(type.title)}
                  disabled={loading}
                  className={`flex flex-col items-center justify-center p-6 rounded-xl border transition-all duration-300 hover:-translate-y-1 hover:shadow-lg ${
                    isDarkMode 
                      ? 'bg-slate-800/50 border-slate-700 hover:bg-slate-800 hover:border-indigo-500/50' 
                      : 'bg-slate-50 border-slate-200 hover:bg-white hover:border-indigo-400'
                  } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  {type.icon}
                  <span className="mt-3 font-medium">{type.title}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Import Maps Section */}
          <div className="flex flex-col space-y-4 border-t md:border-t-0 md:border-l pt-8 md:pt-0 md:pl-12 border-slate-200 dark:border-slate-800">
            <h3 className="text-xl font-semibold flex items-center gap-2">
              <Search className="w-5 h-5 text-emerald-500" /> Import Maps
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">Import a map into the Zen engine.</p>
            
            <div className={`flex-1 rounded-xl border ${isDarkMode ? 'border-slate-700 bg-slate-800/30' : 'border-slate-200 bg-slate-50'} overflow-y-auto max-h-64`}>
              {fetchingMaps ? (
                <div className="flex items-center justify-center h-full p-8 text-slate-500">
                  <div className="animate-spin w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full mr-3"></div>
                  Loading Maps...
                </div>
              ) : basicMaps.length === 0 ? (
                <div className="flex items-center justify-center h-full p-8 text-slate-500 text-center">
                  No Maps found. Create one first or start fresh.
                </div>
              ) : (
                <ul className="divide-y divide-slate-200 dark:divide-slate-700/50">
                  {basicMaps.map(map => (
                    <li key={map.id} className="flex items-center justify-between p-4 hover:bg-black/5 transition-colors">
                      <div className="flex flex-col">
                        <span className="font-medium truncate max-w-[200px]">{map.title}</span>
                        <span className="text-xs text-slate-500">{map.updated_at ? new Date(map.updated_at).toLocaleDateString() : 'Never'}</span>
                      </div>
                      <button
                        onClick={() => handleImport(map.id)}
                        disabled={loading}
                        className={`px-4 py-2 text-sm font-semibold rounded-lg bg-indigo-500 text-white hover:bg-indigo-600 transition-colors shadow-md ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                      >
                        Import
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        {loading && (
          <div className="absolute inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center rounded-2xl">
            <div className="bg-white dark:bg-slate-800 px-6 py-4 rounded-xl shadow-xl flex items-center gap-4">
              <div className="animate-spin w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full"></div>
              <span className="font-semibold text-slate-700 dark:text-slate-200">Initializing Engine...</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
