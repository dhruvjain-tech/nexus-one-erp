/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import * as d3 from "d3";
import { motion, AnimatePresence } from "motion/react";
import {
  Network,
  Search,
  Plus,
  Loader2,
  CheckCircle,
  HelpCircle,
  ArrowRight,
  Info,
  Layers,
  ChevronRight,
  Database,
  Filter,
  Users,
  Target,
  Brain,
  Workflow,
  AlertTriangle,
  ZoomIn,
  ZoomOut,
  Maximize2,
  MapPin,
  PlayCircle
} from "lucide-react";
import { User } from "../types";

// Extending node/link typings for D3 force layout
interface GraphNode extends d3.SimulationNodeDatum {
  id: string;
  label: string;
  type: string;
  details?: any;
}

interface GraphLink extends d3.SimulationLinkDatum<GraphNode> {
  id: string;
  source: string | GraphNode;
  target: string | GraphNode;
  relationship: string;
  details?: any;
}

interface NetworkGraphModuleProps {
  user: User;
  onPostActivity: (action: string, details: string) => void;
  onAddNotification: (title: string, description: string, category: string) => void;
}

export default function NetworkGraphModule({
  user,
  onPostActivity,
  onAddNotification
}: NetworkGraphModuleProps) {
  const [nodes, setNodes] = useState<GraphNode[]>([]);
  const [links, setLinks] = useState<GraphLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Focus & HUD state
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
  const [hoveredNode, setHoveredNode] = useState<GraphNode | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<string>("All");

  // Form states to add custom elements
  const [showAddNodeModal, setShowAddNodeModal] = useState(false);
  const [showAddEdgeModal, setShowAddEdgeModal] = useState(false);
  const [newNodeLabel, setNewNodeLabel] = useState("");
  const [newNodeType, setNewNodeType] = useState("Employee");
  const [edgeSource, setEdgeSource] = useState("");
  const [edgeTarget, setEdgeTarget] = useState("");
  const [edgeRelation, setEdgeRelation] = useState("RELATED_TO");
  const [submitting, setSubmitting] = useState(false);

  // View state: 'graph' or 'explorer'
  const [activeTab, setActiveTab] = useState<"graph" | "explorer">("graph");

  const svgRef = useRef<SVGSVGElement | null>(null);
  const gRef = useRef<SVGGElement | null>(null);

  // Load Graph Nodes and Links
  const fetchGraph = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/org/graph");
      if (!res.ok) throw new Error("Could not download corporate knowledge graph structure.");
      const data = await res.json();
      
      // Clone nodes/edges so we don't mutate state objects directly
      const loadedNodes: GraphNode[] = (data.nodes || []).map((n: any) => ({ ...n }));
      const loadedLinks: GraphLink[] = (data.edges || []).map((e: any) => ({ ...e }));
      
      setNodes(loadedNodes);
      setLinks(loadedLinks);
      
      // Select first node if nothing is selected yet
      if (loadedNodes.length > 0 && !selectedNode) {
        setSelectedNode(loadedNodes[0]);
      }
      
      setError(null);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Dynamic graph load failure.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGraph();
  }, []);

  // Node styles / colors helper
  const getNodeColor = (type: string, isSelected: boolean) => {
    if (isSelected) return "#eab308"; // Golden selected outline
    switch (type) {
      case "Department": return "#14b8a6"; // Teal
      case "Employee": return "#a78bfa"; // Soft Purple
      case "Project": return "#3b82f6"; // Blue
      case "Product": return "#f97316"; // Orange
      case "Customer": return "#f59e0b"; // Amber/Gold
      case "Vendor": return "#ec4899"; // Pink
      case "Meeting": return "#06b6d4"; // Cyan
      case "Decision": return "#10b981"; // Emerald
      case "Strategy": return "#f43f5e"; // Rose
      case "Recommendation": return "#8b5cf6"; // Medium Purple
      default: return "#94a3b8"; // Slate Slate
    }
  };

  const getNodeSize = (type: string) => {
    switch (type) {
      case "Department": return 18;
      case "Employee": return 14;
      case "Project": return 15;
      case "Customer": return 14;
      case "Vendor": return 13;
      case "Product": return 13;
      case "Meeting": return 11;
      case "Decision": return 12;
      default: return 12;
    }
  };

  // Build simulation using React references & D3
  useEffect(() => {
    if (loading || nodes.length === 0 || !svgRef.current || !gRef.current) return;

    const width = 800;
    const height = 550;

    // Remove any previous rendered nodes or links inside groups
    const g = d3.select(gRef.current);
    g.selectAll("*").remove();

    // Map source and target references
    const simNodes = nodes.map(n => ({ ...n }));
    const simLinks = links.map(l => {
      const srcId = typeof l.source === "object" ? (l.source as any).id : l.source;
      const tgtId = typeof l.target === "object" ? (l.target as any).id : l.target;
      return {
        ...l,
        source: srcId,
        target: tgtId
      };
    }).filter(l => 
      simNodes.some(n => n.id === l.source) && simNodes.some(n => n.id === l.target)
    ) as GraphLink[];

    // Define simulation Forces
    const simulation = d3.forceSimulation<GraphNode>(simNodes)
      .force("link", d3.forceLink<GraphNode, GraphLink>(simLinks)
        .id((d) => d.id)
        .distance(120)
      )
      .force("charge", d3.forceManyBody().strength(-200))
      .force("center", d3.forceCenter(width / 2, height / 2))
      .force("collision", d3.forceCollide().radius((d: any) => getNodeSize(d.type) + 12));

    // Define Arrow head points
    g.append("defs").selectAll("marker")
      .data(["ARROW_PTR"])
      .enter().append("marker")
      .attr("id", (d) => d)
      .attr("viewBox", "0 -5 10 10")
      .attr("refX", 25)
      .attr("refY", 0)
      .attr("markerWidth", 6)
      .attr("markerHeight", 6)
      .attr("orient", "auto")
      .append("path")
      .attr("fill", "#1e1b4b")
      .attr("stroke", "#4338ca")
      .attr("stroke-width", "1")
      .attr("d", "M0,-4L10,0L0,4");

    // Drawing relationships (lines)
    const linkGroup = g.append("g")
      .attr("stroke-width", 2)
      .selectAll("g")
      .data(simLinks)
      .enter().append("g");

    const linkLines = linkGroup.append("line")
      .attr("stroke", "#312e81")
      .attr("marker-end", "url(#ARROW_PTR)");

    const linkLabels = linkGroup.append("text")
      .attr("fill", "#64748b")
      .attr("font-size", "7.5px")
      .attr("font-family", "monospace")
      .attr("text-anchor", "middle")
      .text((d) => d.relationship);

    // Drawing Nodes
    const nodeGroup = g.append("g")
      .selectAll<SVGGElement, GraphNode>("g")
      .data(simNodes)
      .enter().append("g")
      .attr("class", "cursor-pointer")
      .on("click", (event, d: GraphNode) => {
        // Find corresponding state node
        const realNode = nodes.find(n => n.id === d.id);
        if (realNode) {
          setSelectedNode(realNode);
        }
      })
      .on("mouseover", (event, d: GraphNode) => {
        const realNode = nodes.find(n => n.id === d.id);
        if (realNode) setHoveredNode(realNode);
      })
      .on("mouseout", () => {
        setHoveredNode(null);
      })
      .call(
        d3.drag<SVGGElement, GraphNode>()
          .on("start", dragstarted)
          .on("drag", dragged)
          .on("end", dragended)
      );

    // Filter coloring & focus highlighting shadow
    nodeGroup.append("circle")
      .attr("r", (d: GraphNode) => getNodeSize(d.type))
      .attr("fill", (d: GraphNode) => getNodeColor(d.type, false))
      .attr("stroke", "#090911")
      .attr("stroke-width", 2);

    // Node Name labels
    nodeGroup.append("text")
      .attr("dy", (d: GraphNode) => getNodeSize(d.type) + 12)
      .attr("text-anchor", "middle")
      .attr("fill", "#cbd5e1")
      .attr("font-size", "10px")
      .attr("font-weight", "500")
      .attr("font-family", "sans-serif")
      .text((d: GraphNode) => d.label);

    // Node Type tiny tag under Label
    nodeGroup.append("text")
      .attr("dy", (d: GraphNode) => getNodeSize(d.type) + 21)
      .attr("text-anchor", "middle")
      .attr("fill", "#64748b")
      .attr("font-size", "7px")
      .attr("font-family", "monospace")
      .text((d: GraphNode) => d.type.toUpperCase());

    // Highlight selected or searched nodes dynamically
    const updateHighlights = () => {
      nodeGroup.selectAll("circle")
        .transition()
        .duration(150)
        .attr("stroke", (d: any) => {
          const isSelected = selectedNode && selectedNode.id === d.id;
          const isSearched = searchQuery && d.label.toLowerCase().includes(searchQuery.toLowerCase());
          if (isSelected) return "#eab308";
          if (isSearched) return "#60a5fa";
          return "#090911";
        })
        .attr("stroke-width", (d: any) => {
          const isSelected = selectedNode && selectedNode.id === d.id;
          const isSearched = searchQuery && d.label.toLowerCase().includes(searchQuery.toLowerCase());
          return (isSelected || isSearched) ? 3 : 1.5;
        })
        .attr("r", (d: any) => {
          const isSelected = selectedNode && selectedNode.id === d.id;
          return isSelected ? getNodeSize(d.type) + 2 : getNodeSize(d.type);
        });
    };

    // Listeners for layout ticks
    simulation.on("tick", () => {
      linkLines
        .attr("x1", (d: any) => d.source.x)
        .attr("y1", (d: any) => d.source.y)
        .attr("x2", (d: any) => d.target.x)
        .attr("y2", (d: any) => d.target.y);

      linkLabels
        .attr("x", (d: any) => (d.source.x + d.target.x) / 2)
        .attr("y", (d: any) => (d.source.y + d.target.y) / 2 - 4);

      nodeGroup.attr("transform", (d: GraphNode) => `translate(${d.x ?? 0},${d.y ?? 0})`);
    });

    // Zoom & pan handler logic
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.3, 3])
      .on("zoom", (event) => {
        d3.select(gRef.current).attr("transform", event.transform);
      });

    d3.select(svgRef.current).call(zoom);

    function dragstarted(event: any, d: GraphNode) {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      d.fx = d.x;
      d.fy = d.y;
    }

    function dragged(event: any, d: GraphNode) {
      d.fx = event.x;
      d.fy = event.y;
    }

    function dragended(event: any, d: GraphNode) {
      if (!event.active) simulation.alphaTarget(0);
      d.fx = null;
      d.fy = null;
    }

    // Run trigger
    updateHighlights();

    return () => {
      simulation.stop();
    };
  }, [loading, nodes, links, selectedNode, searchQuery]);

  // Submit new node form
  const handleAddNode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNodeLabel) return;
    try {
      setSubmitting(true);
      const res = await fetch("/api/org/graph/nodes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ label: newNodeLabel, type: newNodeType })
      });
      if (!res.ok) throw new Error("Could not spawn custom entity node.");
      
      const createdNode = await res.json();
      onPostActivity("COMMIT_GRAPH_NODE", `Added custom Knowledge Graph entity: ${newNodeLabel} [${newNodeType}]`);
      onAddNotification("Knowledge Graph Node Added", `Successfully injected digital entity node: "${newNodeLabel}"`, "COMPLIANCE");
      
      // Refresh
      await fetchGraph();
      setNewNodeLabel("");
      setShowAddNodeModal(false);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Submit new standard relationship link
  const handleAddEdge = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!edgeSource || !edgeTarget) return;
    try {
      setSubmitting(true);
      const res = await fetch("/api/org/graph/edges", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source: edgeSource, target: edgeTarget, relationship: edgeRelation })
      });
      if (!res.ok) throw new Error("Could not construct new relationship edge.");
      
      onPostActivity("COMMIT_GRAPH_EDGE", `Established mapped relationship: ${edgeSource} → ${edgeRelation} → ${edgeTarget}`);
      onAddNotification("Graph Relationship Committed", `Wired digital graph connection between nodes successfully.`, "OPERATIONS");
      
      await fetchGraph();
      setShowAddEdgeModal(false);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Filter list by Type or search query
  const typesList = ["All", "Department", "Employee", "Project", "Product", "Customer", "Vendor", "Meeting", "Decision"];
  
  const filteredNodes = nodes.filter(n => {
    const matchesSearch = n.label.toLowerCase().includes(searchQuery.toLowerCase()) || n.type.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterType === "All" || n.type === filterType;
    return matchesSearch && matchesFilter;
  });

  // IMPACT ANALYSIS ENGINE
  // Resolve what is directly linked to the Selected Node
  const getImpactDetails = () => {
    if (!selectedNode) return { incoming: [], outgoing: [], projects: [], departments: [], employees: [], decisions: [] };

    const outgoing = links.filter((l) => {
      const srcId = typeof l.source === "object" ? (l.source as any).id : l.source;
      return srcId === selectedNode.id;
    });

    const incoming = links.filter((l) => {
      const tgtId = typeof l.target === "object" ? (l.target as any).id : l.target;
      return tgtId === selectedNode.id;
    });

    // Map departments, projects, employees, decisions involved
    const connectedNodeIDs = new Set<string>();
    links.forEach((l) => {
      const srcId = typeof l.source === "object" ? (l.source as any).id : l.source;
      const tgtId = typeof l.target === "object" ? (l.target as any).id : l.target;
      if (srcId === selectedNode.id) connectedNodeIDs.add(tgtId);
      if (tgtId === selectedNode.id) connectedNodeIDs.add(srcId);
    });

    const connectedNodes = nodes.filter(n => connectedNodeIDs.has(n.id));

    return {
      outgoing,
      incoming,
      projects: connectedNodes.filter(n => n.type === "Project"),
      departments: connectedNodes.filter(n => n.type === "Department"),
      employees: connectedNodes.filter(n => n.type === "Employee"),
      decisions: connectedNodes.filter(n => n.type === "Decision"),
    };
  };

  const impact = getImpactDetails();

  // Reset zoom & transform view helper
  const handleResetZoom = () => {
    if (svgRef.current) {
      const svg = d3.select(svgRef.current);
      svg.transition().duration(500).call(
        d3.zoom().transform as any,
        d3.zoomIdentity
      );
    }
  };

  return (
    <div id="knowledge-graph-workspace" className="flex flex-col h-full bg-[#040307] text-slate-100 overflow-y-auto">
      {/* Upper Title Area */}
      <div className="p-6 bg-gradient-to-r from-[#0a0915] to-[#040307] border-b border-indigo-950/40 sticky top-0 bg-opacity-95 backdrop-blur-md z-40 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Network className="w-5 h-5 text-indigo-400" />
            <h2 className="text-xl font-bold tracking-tight text-white font-sans">ENTERPRISE KNOWLEDGE GRAPH</h2>
          </div>
          <p className="text-xs text-slate-400 max-w-2xl font-sans text-line-clamp-2">
            P8B Mapped Intelligence Engine. Explore connected enterprise vertices, execute strategic impact modeling, and traverse relationships across decisions, employees, and ERP structures.
          </p>
        </div>

        {/* Workspace controls */}
        <div className="flex items-center gap-2.5">
          <div className="flex bg-black/40 border border-indigo-950/80 p-0.5 rounded-lg">
            <button
              onClick={() => setActiveTab("graph")}
              className={`px-3 py-1 text-xs font-bold font-sans rounded-md transition ${
                activeTab === "graph" ? "bg-indigo-600/90 text-white" : "text-slate-400 hover:text-white hover:cursor-pointer"
              }`}
            >
              Interactive Graph
            </button>
            <button
              onClick={() => setActiveTab("explorer")}
              className={`px-3 py-1 text-xs font-bold font-sans rounded-md transition ${
                activeTab === "explorer" ? "bg-indigo-600/90 text-white" : "text-slate-400 hover:text-white hover:cursor-pointer"
              }`}
            >
              Connected Explorer
            </button>
          </div>

          <button
            onClick={() => setShowAddNodeModal(true)}
            className="px-3.5 py-1.5 bg-indigo-950/60 border border-indigo-500/30 hover:bg-indigo-900/30 text-indigo-300 rounded-lg text-xs font-bold flex items-center gap-1.5 hover:cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Entity Node</span>
          </button>
          
          <button
            onClick={() => setShowAddEdgeModal(true)}
            className="px-3.5 py-1.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-lg shadow-indigo-500/10 hover:cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Link Relation</span>
          </button>
        </div>
      </div>

      {/* Primary Panels Workspace */}
      <div className="p-6 grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* LEFT COLUMN/TOP ROW: SEARCH AND CONTROLS (Common to both modes) */}
        <div className="space-y-6 lg:col-span-1">
          {/* Quick HUD filter */}
          <div className="bg-[#0b0a1d]/60 border border-indigo-950/60 p-4 rounded-xl space-y-4">
            <h4 className="text-xs font-bold text-slate-350 font-mono uppercase tracking-wider">Search & Scope Filter</h4>
            
            <div className="relative">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
              <input
                type="text"
                className="w-full bg-black/40 border border-indigo-950 text-xs text-white p-2.5 pl-9 rounded-lg outline-none focus:border-indigo-500/40"
                placeholder="Search label, owner, type..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] text-slate-500 font-mono uppercase">Filter Vertices Type</label>
              <div className="grid grid-cols-2 gap-1.5">
                {typesList.map((type) => (
                  <button
                    key={type}
                    onClick={() => setFilterType(type)}
                    className={`py-1.5 px-2 rounded-lg text-[10px] font-bold font-mono transition text-left border ${
                      filterType === type 
                        ? "bg-indigo-600 border-indigo-400 text-white" 
                        : "bg-black/30 border-indigo-950/60 text-slate-400 hover:text-slate-200 hover:cursor-pointer"
                    }`}
                  >
                    • {type}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* ACTIVE VERTEXT INSPECTION / IMPACT PANEL */}
          <div className="bg-[#0b0a1d]/60 border border-indigo-950/60 p-4 rounded-xl space-y-4 relative overflow-hidden">
            <h4 className="text-xs font-bold text-slate-350 font-mono uppercase tracking-wider border-b border-indigo-950/35 pb-2">Impact Analysis Dashboard</h4>
            
            {selectedNode ? (
              <div className="space-y-4">
                {/* Node main tag banner */}
                <div className="p-3 bg-black/40 border border-indigo-950/80 rounded-xl space-y-1">
                  <span className="px-1.5 py-0.5 rounded text-[8px] font-bold font-mono text-white/90" style={{ backgroundColor: getNodeColor(selectedNode.type, false) }}>
                    {selectedNode.type}
                  </span>
                  <h3 className="text-sm font-bold text-white mt-1">{selectedNode.label}</h3>
                  <span className="text-[9px] text-slate-500 font-mono block">Node GUID: {selectedNode.id}</span>
                </div>

                {/* Details list inside selected item */}
                {selectedNode.details && Object.keys(selectedNode.details).length > 0 && (
                  <div className="bg-black/20 border border-indigo-950/30 p-2.5 rounded-lg space-y-1 text-[11px] font-mono leading-normal text-slate-350">
                    <p className="text-slate-500 uppercase text-[9px] font-bold pb-1.5 border-b border-indigo-950/10">Enterprise Attributes</p>
                    {Object.entries(selectedNode.details).map(([key, val]: [string, any]) => (
                      <div key={key} className="flex justify-between">
                        <span className="text-slate-500 capitalize">{key}:</span>
                        <span className="text-indigo-300 font-bold max-w-[130px] truncate">{String(val)}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Impact Modeling Metrics boxes */}
                <div className="space-y-2 pt-1 border-t border-indigo-950/30">
                  <p className="text-[10px] text-slate-400 font-mono uppercase font-bold">Connected Vertices Map</p>
                  
                  {impact.departments.length > 0 && (
                    <div className="p-2 bg-teal-950/10 border border-teal-950/50 rounded-lg text-xs leading-normal">
                      <strong className="text-teal-400">Affected Departments ({impact.departments.length}):</strong>
                      <p className="text-slate-400 text-[11px] mt-0.5">{impact.departments.map(d => d.label).join(", ")}</p>
                    </div>
                  )}

                  {impact.projects.length > 0 && (
                    <div className="p-2 bg-blue-950/10 border border-blue-950/50 rounded-lg text-xs leading-normal">
                      <strong className="text-blue-400">Impacted Projects ({impact.projects.length}):</strong>
                      <p className="text-slate-400 text-[11px] mt-0.5">{impact.projects.map(p => p.label).join(", ")}</p>
                    </div>
                  )}

                  {impact.employees.length > 0 && (
                    <div className="p-2 bg-indigo-950/20 border border-indigo-950/50 rounded-lg text-xs leading-normal">
                      <strong className="text-indigo-300">Staff Involved ({impact.employees.length}):</strong>
                      <p className="text-slate-400 text-[11px] mt-0.5">{impact.employees.map(e => e.label).join(", ")}</p>
                    </div>
                  )}

                  {impact.decisions.length > 0 && (
                    <div className="p-2 bg-emerald-950/10 border border-emerald-950/50 rounded-lg text-xs leading-normal">
                      <strong className="text-emerald-400">Related Decisions ({impact.decisions.length}):</strong>
                      <p className="text-slate-400 text-[11px] mt-0.5">{impact.decisions.map(d => d.label).join(", ")}</p>
                    </div>
                  )}

                  {impact.incoming.length === 0 && impact.outgoing.length === 0 && (
                    <p className="text-[10px] text-slate-500 font-sans italic">This entity is temporarily isolated. Map relations using the "Link Relation" trigger.</p>
                  )}
                </div>
              </div>
            ) : (
              <div className="text-center py-10 text-slate-500 text-xs font-sans">
                Select an entity vertex on the graph or in the list to reveal simulated impact models immediately.
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: GRAPH CANVAS OR CONNECTED EXPLORER */}
        <div className="lg:col-span-3 space-y-6">
          {activeTab === "graph" ? (
            <div className="bg-[#0b0a1d]/40 border border-indigo-950/60 rounded-2xl p-5 relative min-h-[550px] shadow-lg shadow-black/40">
              {/* Context bar top layout */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 absolute top-6 left-6 right-6 z-10 pointer-events-none">
                <span className="px-2.5 py-1 rounded-full text-[9px] bg-indigo-950/80 border border-indigo-500/30 text-indigo-300 backdrop-blur-sm shadow flex items-center gap-1.5 self-start pointer-events-auto">
                  <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-ping"></span>
                  Interactive Living Digital Twin Model
                </span>

                {/* Reset Zoom HUD button */}
                <div className="flex gap-1.5 pointer-events-auto self-end">
                  <button
                    onClick={handleResetZoom}
                    className="p-1 px-2.5 text-[9px] font-bold font-mono bg-indigo-950/80 border border-indigo-500/30 text-slate-200 rounded hover:bg-indigo-900 shadow-sm backdrop-blur-md hover:cursor-pointer flex items-center gap-1"
                    title="Recenter SVG viewport coordinates"
                  >
                    <Maximize2 className="w-3 h-3" />
                    <span>Recenter</span>
                  </button>
                </div>
              </div>

              {/* D3 Simulation SVG canvas wrapper */}
              <div className="w-full flex justify-center bg-black/45 rounded-xl border border-indigo-950/50 py-4 overflow-hidden relative">
                {loading ? (
                  <div className="flex flex-col items-center justify-center h-[500px] gap-3">
                    <Loader2 className="w-7 h-7 text-indigo-500 animate-spin" />
                    <p className="text-xs text-slate-500 font-mono">Simulating physical connections gravity...</p>
                  </div>
                ) : (
                  <svg
                    ref={svgRef}
                    viewBox="0 0 800 550"
                    className="w-full max-w-[800px] h-[500px] select-none block"
                  >
                    {/* Transforming nested elements based on pan coordinates */}
                    <g ref={gRef} />
                  </svg>
                )}
              </div>

              {/* Explaining dynamic graphics legend */}
              <div className="mt-4 flex flex-wrap items-center justify-center gap-4 text-[9px] font-mono text-slate-500">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: getNodeColor("Department", false) }} />
                  Department
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: getNodeColor("Employee", false) }} />
                  Employee (HR)
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: getNodeColor("Project", false) }} />
                  Project Ledger
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: getNodeColor("Product", false) }} />
                  BOM Product
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: getNodeColor("Customer", false) }} />
                  Customer
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: getNodeColor("Vendor", false) }} />
                  Supply Vendor
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: getNodeColor("Decision", false) }} />
                  Decision
                </span>
              </div>
            </div>
          ) : (
            /* Tab Content: Connected Explorer Workspace */
            <div className="bg-[#0b0a1d]/40 border border-indigo-950/60 rounded-2xl p-6 space-y-6">
              <div className="flex items-center justify-between border-b border-indigo-950/40 pb-3">
                <div className="flex items-center gap-2">
                  <Database className="w-4 h-4 text-cyan-400" />
                  <h3 className="text-sm font-bold text-white font-sans uppercase">Enterprise Mapped Relations Explorer</h3>
                </div>
                <span className="text-xs text-slate-500 font-mono">Dynamic traversing list</span>
              </div>

              {/* Graph Nodes master list */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[500px] overflow-y-auto pr-2">
                {filteredNodes.map((n) => {
                  const isCurSelected = selectedNode && selectedNode.id === n.id;
                  return (
                    <div
                      key={n.id}
                      onClick={() => setSelectedNode(n)}
                      className={`p-4 border rounded-xl hover:cursor-pointer transition duration-150 flex items-start gap-3.5 relative overflow-hidden ${
                        isCurSelected 
                          ? "bg-indigo-950/40 border-indigo-500/80 shadow-md shadow-indigo-500/5 text-white" 
                          : "bg-black/35 border-indigo-950/50 hover:border-indigo-800 text-slate-300"
                      }`}
                    >
                      {/* Left category indicator */}
                      <div className="w-1.5 h-12 bg-indigo-500 rounded" style={{ backgroundColor: getNodeColor(n.type, isCurSelected || false) }} />

                      <div className="space-y-1 flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[9px] font-bold font-mono tracking-wider text-slate-500 uppercase">{n.type}</span>
                          <span className="text-[9px] text-slate-600 font-mono">GUID: {n.id}</span>
                        </div>
                        <h4 className="text-xs font-bold font-sans truncate">{n.label}</h4>
                        {n.details && n.details.role && (
                          <p className="text-[10px] text-slate-400 italic font-sans">{n.details.role}</p>
                        )}
                        {n.details && n.details.description && (
                          <p className="text-[10px] text-slate-400 line-clamp-1">{n.details.description}</p>
                        )}
                      </div>

                      {/* Explore related traverse button */}
                      <div className="self-center">
                        <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" />
                      </div>
                    </div>
                  );
                })}

                {filteredNodes.length === 0 && (
                  <p className="text-center py-10 text-slate-500 text-xs font-sans col-span-2">
                    No connected entity nodes match current filter parameters. Let's create some!
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* POPUP: ADD ENTITY NODE MODAL */}
      <AnimatePresence>
        {showAddNodeModal && (
          <div className="fixed inset-0 bg-black/85 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#0b0a1d] border border-indigo-900/40 p-6 rounded-2xl w-full max-w-sm space-y-4 shadow-2xl relative"
            >
              <div className="flex items-center justify-between border-b border-indigo-950/50 pb-3">
                <h3 className="text-xs font-bold text-white font-sans uppercase tracking-widest flex items-center gap-2">
                  <Database className="w-4 h-4 text-indigo-400" />
                  Spawn Digital Vertex
                </h3>
                <button
                  onClick={() => setShowAddNodeModal(false)}
                  className="text-slate-400 hover:text-white font-sans text-xs hover:cursor-pointer"
                >
                  ✕ Close
                </button>
              </div>

              <form onSubmit={handleAddNode} className="space-y-4 font-sans">
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 font-mono uppercase tracking-wider block">Entity Label *</label>
                  <input
                    type="text"
                    required
                    className="w-full bg-black/40 border border-indigo-950 text-xs text-white p-2.5 rounded-lg outline-none focus:border-indigo-500/45"
                    placeholder="e.g. Asia Logistics Fab hub"
                    value={newNodeLabel}
                    onChange={(e) => setNewNodeLabel(e.target.value)}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 font-mono uppercase tracking-wider block">Entity Category *</label>
                  <select
                    className="w-full bg-black/40 border border-indigo-950 text-xs text-white p-2.5 rounded-lg outline-none focus:border-indigo-500/45"
                    value={newNodeType}
                    onChange={(e) => setNewNodeType(e.target.value)}
                  >
                    {typesList.filter(t => t !== "All").map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full mt-2 bg-gradient-to-r from-indigo-600 to-blue-600 text-white font-bold text-xs py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 hover:cursor-pointer transition"
                >
                  {submitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Commit Entity Node"}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* POPUP: LINK RELATION MODAL (ADD EDGE) */}
      <AnimatePresence>
        {showAddEdgeModal && (
          <div className="fixed inset-0 bg-black/85 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#0b0a1d] border border-indigo-900/40 p-6 rounded-2xl w-full max-w-sm space-y-4 shadow-2xl relative"
            >
              <div className="flex items-center justify-between border-b border-indigo-950/50 pb-3">
                <h3 className="text-xs font-bold text-white font-sans uppercase tracking-widest flex items-center gap-2">
                  <Layers className="w-4 h-4 text-cyan-400" />
                  Weld Graph Relation
                </h3>
                <button
                  onClick={() => setShowAddEdgeModal(false)}
                  className="text-slate-400 hover:text-white font-sans text-xs hover:cursor-pointer"
                >
                  ✕ Close
                </button>
              </div>

              <form onSubmit={handleAddEdge} className="space-y-4 font-sans">
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 font-mono uppercase tracking-wider block">Source Vertex *</label>
                  <select
                    className="w-full bg-black/40 border border-indigo-950 text-xs text-white p-2.5 rounded-lg outline-none focus:border-indigo-500/45"
                    value={edgeSource}
                    onChange={(e) => setEdgeSource(e.target.value)}
                    required
                  >
                    <option value="">-- Choose Source vertex --</option>
                    {nodes.map(n => (
                      <option key={n.id} value={n.id}>{n.label} [{n.type}]</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 font-mono uppercase tracking-wider block">Relationship Label *</label>
                  <select
                    className="w-full bg-black/40 border border-indigo-950 text-xs text-white p-2.5 rounded-lg outline-none focus:border-indigo-500/45"
                    value={edgeRelation}
                    onChange={(e) => setEdgeRelation(e.target.value)}
                  >
                    <option value="MEMBER_OF">MEMBER_OF</option>
                    <option value="LEADS_PROJECT">LEADS_PROJECT</option>
                    <option value="SPONSORS_PROJECT">SPONSORS_PROJECT</option>
                    <option value="SUPPLIES_PRODUCT">SUPPLIES_PRODUCT</option>
                    <option value="DELIVERS_TO_CUSTOMER">DELIVERS_TO_CUSTOMER</option>
                    <option value="DECIDED_IN_MEETING">DECIDED_IN_MEETING</option>
                    <option value="DIRECTS_DEPARTMENT">DIRECTS_DEPARTMENT</option>
                    <option value="AFFECTS_DEPARTMENT">AFFECTS_DEPARTMENT</option>
                    <option value="RELATED_TO">RELATED_TO</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 font-mono uppercase tracking-wider block">Target Vertex *</label>
                  <select
                    className="w-full bg-black/40 border border-indigo-950 text-xs text-white p-2.5 rounded-lg outline-none focus:border-indigo-500/45"
                    value={edgeTarget}
                    onChange={(e) => setEdgeTarget(e.target.value)}
                    required
                  >
                    <option value="">-- Choose Target vertex --</option>
                    {nodes.filter(n => n.id !== edgeSource).map(n => (
                      <option key={n.id} value={n.id}>{n.label} [{n.type}]</option>
                    ))}
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full mt-2 bg-gradient-to-r from-indigo-600 to-blue-600 text-white font-bold text-xs py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 hover:cursor-pointer transition"
                >
                  {submitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Establish Graph Link"}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
