import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ReactFlowProvider } from 'reactflow';
import api from '../api/axios';
import useSkillTreeStore from '../store/useSkillTreeStore';

import TopNavBar from '../components/SkillTreeEngine/TopNavBar';
import BasicEditor from '../components/SkillTreeEngine/BasicEditor';
import ZenEditor from '../components/SkillTreeEngine/ZenEditor';
import DevEditor from '../components/SkillTreeEngine/DevEditor';
import ZenModeEntryModal from '../components/SkillTreeEngine/ZenModeEntryModal';

export default function FlownoticEngine({ isDarkMode, toggleDarkMode }) {
  // ── URL params are the single source of truth ────────────────────────────
  // Matches both  /editor/:mode/:id  and  /skill-tree/:id  (mode will be undefined there)
  const { mode, id } = useParams();
  const navigate = useNavigate();

  // Derive the active editor mode: prefer URL 'mode' param, otherwise fall
  // back to 'basic' (covers the /skill-tree/:id legacy routes).
  const activeMode = mode || 'basic';

  // ── Local state (UI-only, not route-critical) ────────────────────────────
  const [currentMap, setCurrentMap]   = useState(null);
  const [zenMapData, setZenMapData]   = useState(null);
  const [user, setUser]               = useState(null);
  const [isSaving, setIsSaving]       = useState(false);
  const [lastSaved, setLastSaved]     = useState(null);

  // isMigrating: set to true the moment a mode-switch navigate() fires.
  // Blocks auto-save from running during/immediately after migration so a
  // stale PUT can't undo the PATCH that just set editor_mode = 'zen'.
  // Cleared automatically after a 5-second cooldown (longer than the 3-second
  // auto-save debounce, ensuring the pending timer is always cancelled first).
  const isMigrating = useRef(false);
  const migrationCooldownRef = useRef(null);

  const {
    nodes,
    edges,
    setNodes,
    setEdges,
    treeInfo,
    setTreeInfo,
    setAutoSaveStatus,
    setLastEdited
  } = useSkillTreeStore();

  const isOwner = !treeInfo.userId || (user && treeInfo.userId === user?.id);

  // ── Fetch current user ───────────────────────────────────────────────────
  useEffect(() => {
    const fetchMe = async () => {
      try {
        const res = await api.get('/api/auth/me');
        setUser(res.data);
      } catch { /* login required handled by router */ }
    };
    fetchMe();
  }, []);

  // ── Fetch map data & URL-mode guard ─────────────────────────────────────
  useEffect(() => {
    if (id && id !== 'new') {
      const fetchTree = async () => {
        try {
          const response = await api.get(`/api/skill-trees/${id}`);
          setCurrentMap(response.data);

          const {
            nodes: apiNodes,
            edges: apiEdges,
            title,
            description,
            is_public,
            engine_mode,
            editor_mode,
            user_id
          } = response.data;

          // ── Mode mismatch guard ────────────────────────────────────────
          // If the URL mode doesn't match what the DB says, redirect so the
          // URL always reflects the true persisted state (survives refresh).
          if (editor_mode && editor_mode !== activeMode) {
            navigate(`/editor/${editor_mode}/${id}`, { replace: true });
            return; // bail out — the redirect will re-run this effect
          }

          setTreeInfo({
            title,
            description,
            isPublic: is_public,
            engineMode: engine_mode || 'skill-tree',
            userId: user_id,
            id: id
          });

          setNodes(apiNodes.map(n => ({
            id: n.id,
            type: n.type,
            position: { x: n.position_x, y: n.position_y },
            data: {
              heading: n.heading || n.label,
              subHeading: n.subHeading || n.description,
              icon: n.icon || '',
              customLog: n.customLog || n.progress_notes || '',
              resource_links: n.resource_links || [],
              type: n.type,
              status: n.status || 'not-started',
              isDarkMode: isDarkMode,
              isOwner: (!user_id || (user && user_id === user?.id)),
              shape: (n.type === 'StickyNote' || n.shape === 'StickyNote')
                ? 'StickyNote'
                : (n.shape || 'Rectangle'),
              color: n.color || null,
              maxConnections: n.max_connections || 1,
              isDeadline: n.is_deadline || false,
              dueDate: n.due_date ? n.due_date.split('T')[0] : '',
              isCritical: n.is_critical || false
            }
          })));

          setEdges(apiEdges.map(e => {
            let meta = null;
            let cleanId = e.id;
            if (e.id.includes('|||')) {
              const parts = e.id.split('|||');
              cleanId = parts[0];
              try { meta = JSON.parse(parts.slice(1).join('|||')); } catch(err) {}
            }
            return {
              id: cleanId,
              source: e.source,
              target: e.target,
              animated: meta ? (meta.animated !== undefined ? meta.animated : true) : true,
              type: meta?.type || 'smoothstep',
              style: meta?.style || { stroke: '#6366f1', strokeWidth: 2 },
              markerEnd: meta ? meta.markerEnd : { type: 'arrowclosed', width: 20, height: 20, color: '#6366f1' }
            };
          }));

          // Populate zen map data for the ZenEditor
          if (editor_mode === 'zen') {
            setZenMapData({ nodes: apiNodes, edges: apiEdges });
          } else {
            setZenMapData(null);
          }
        } catch (error) {
          console.error('Error loading tree:', error);
        }
      };
      fetchTree();
    } else {
      setNodes([]);
      setEdges([]);
      setTreeInfo({ title: 'Blank Canvas', description: '', isPublic: false, engineMode: 'skill-tree' });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, activeMode, setNodes, setEdges, setTreeInfo, isDarkMode, user]);

  // ── Save / auto-save ─────────────────────────────────────────────────────
  const handleSave = async (options = { silent: false }) => {
    if (!options.silent) setIsSaving(true);
    try {
      const payload = {
        title: treeInfo.title,
        description: treeInfo.description,
        is_public: treeInfo.isPublic,
        engine_mode: treeInfo.engineMode || 'skill-tree',
        nodes: nodes.map(n => ({
          id: n.id,
          type: n.type,
          label: n.data.heading || n.data.label,
          description: n.data.subHeading || n.data.description,
          icon: n.data.icon || '',
          position_x: n.position.x,
          position_y: n.position.y,
          status: n.data.status || 'not-started',
          shape: n.data.shape || 'Rectangle',
          color: n.data.color || null,
          max_connections: n.data.maxConnections || 1,
          progress_notes: n.data.customLog || '',
          is_deadline: n.data.isDeadline || false,
          due_date: n.data.isDeadline && n.data.dueDate
            ? (n.data.dueDate.includes('T') ? n.data.dueDate : `${n.data.dueDate}T12:00:00Z`)
            : null,
          is_critical: n.data.isCritical || false
        })),
        edges: edges.map(e => {
          const meta = { style: e.style, animated: e.animated, markerEnd: e.markerEnd, type: e.type };
          const cleanId = e.id.split('|||')[0];
          return {
            id: `${cleanId}|||${JSON.stringify(meta)}`,
            source: e.source,
            target: e.target
          };
        })
      };

      if (id && id !== 'new') {
        await api.put(`/api/skill-trees/${id}`, payload);
      } else {
        const response = await api.post(`/api/skill-trees/`, payload);
        const { id: newId } = response.data;
        setTreeInfo({ ...treeInfo, id: newId });
        navigate(`/skill-tree/${newId}`);
      }

      setLastSaved(new Date().toLocaleTimeString());
    } catch (error) {
      console.error('Error saving tree:', error);
    } finally {
      setIsSaving(false);
    }
  };

  useEffect(() => {
    // Do not auto-save during a mode-switch migration.
    // The 3-second debounce below is shorter than the 5-second cooldown set
    // in onMigrate, so any timer already in flight when migration fires will
    // be cancelled by this effect's cleanup before it can reach the PUT call.
    if (!id || id === 'new' || !isOwner) return;
    if (nodes.length === 0) return;
    if (isMigrating.current) return; // ← ghost-save guard

    const timeoutId = setTimeout(async () => {
      setAutoSaveStatus('saving');
      try {
        await handleSave({ silent: true });
        setAutoSaveStatus('saved');
        setLastEdited(new Date());
      } catch (error) {
        console.error('Auto-save failed', error);
        setAutoSaveStatus('idle');
      }
    }, 3000);

    return () => clearTimeout(timeoutId);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nodes, edges, treeInfo.title, treeInfo.isPublic, treeInfo.engineMode, id, isOwner]);

  // Called by TopNavBar immediately before it calls navigate() for a migration.
  // Raises the migration flag and schedules its own cleanup after 5 seconds
  // (> 3-second auto-save debounce) so no stale PUT can slip through.
  const onMigrate = () => {
    isMigrating.current = true;
    if (migrationCooldownRef.current) clearTimeout(migrationCooldownRef.current);
    migrationCooldownRef.current = setTimeout(() => {
      isMigrating.current = false;
    }, 5000);
  };

  // ── Gate condition ───────────────────────────────────────────────────────
  // ZenModeEntryModal only appears when on exactly /editor/zen (mode === 'zen', no id).
  const showZenGate = activeMode === 'zen' && !id;

  // ── Render ───────────────────────────────────────────────────────────────
  return (
    <ReactFlowProvider>
      <div className={`flex flex-col h-screen overflow-hidden transition-colors duration-500 ${isDarkMode ? 'bg-[#020617] text-slate-200' : 'bg-[#FAFBFF] text-slate-900'}`}>
        <TopNavBar
          onSave={handleSave}
          onFork={() => {}}
          onGoBack={() => navigate('/workspace')}
          isSaving={isSaving}
          lastSaved={lastSaved}
          currentUser={user}
          isDarkMode={isDarkMode}
          toggleDarkMode={toggleDarkMode}
          mode={activeMode}
          currentMap={currentMap}
          onMigrate={onMigrate}
        />
        <div className="flex-1 h-full flex flex-col min-h-0 relative w-full">
          {activeMode === 'basic' && (
            <BasicEditor isDarkMode={isDarkMode} isOwner={isOwner} mode={activeMode} />
          )}

          {/* Zen gate — only when on /editor/zen with NO id */}
          {showZenGate && (
            <ZenModeEntryModal
              isDarkMode={isDarkMode}
              onMapCreated={(newId, data) => {
                setZenMapData(data);
                navigate(`/editor/zen/${newId}`, { replace: true });
              }}
              onMapImported={(newId, data) => {
                setZenMapData(data);
                navigate(`/editor/zen/${newId}`, { replace: true });
              }}
            />
          )}

          {/* Zen editor — only when mode is zen AND a real id exists */}
          {activeMode === 'zen' && id && (
            <ZenEditor isDarkMode={isDarkMode} mapData={zenMapData} />
          )}

          {activeMode === 'dev' && <DevEditor isDarkMode={isDarkMode} />}
        </div>
      </div>
    </ReactFlowProvider>
  );
}
