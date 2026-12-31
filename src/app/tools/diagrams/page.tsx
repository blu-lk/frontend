'use client';

import { useRef, useState } from 'react';
import { useT } from '@/lib/i18n';
import { Download, Link2, Plus, Trash2 } from 'lucide-react';
import { ToolShell } from '@/components/tools/ToolShell';
import { CloudSaveButton } from '@/components/tools/CloudSaveButton';

interface DiagramNode {
  id: string;
  label: string;
  x: number;
  y: number;
  color: string;
}

interface DiagramEdge {
  id: string;
  from: string;
  to: string;
}

const NODE_COLORS = ['#19345F', '#3268C6', '#047857', '#4A5D7A', '#B45309'];

export default function DiagramCanvasPage() {
  const tx = useT();
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [title, setTitle] = useState('Electrical Commissioning Workflow');
  const [nodes, setNodes] = useState<DiagramNode[]>([
    { id: 'n1', label: 'Site Inspection', x: 70, y: 120, color: '#16191E' },
    { id: 'n2', label: 'DB Wiring & Test', x: 310, y: 120, color: '#3268C6' },
    { id: 'n3', label: 'Signed Handover', x: 550, y: 120, color: '#0F766E' },
  ]);
  const [edges, setEdges] = useState<DiagramEdge[]>([
    { id: 'e1', from: 'n1', to: 'n2' },
    { id: 'e2', from: 'n2', to: 'n3' },
  ]);

  const [selectedId, setSelectedId] = useState<string | null>('n2');
  const [connectFrom, setConnectFrom] = useState<string | null>(null);
  const [dragging, setDragging] = useState<{ id: string; ox: number; oy: number } | null>(null);

  const selected = nodes.find((n) => n.id === selectedId) || null;

  function addNode() {
    const id = `n${Date.now()}`;
    setNodes((p) => [
      ...p,
      { id, label: tx('New Step'), x: 140 + ((p.length * 40) % 420), y: 240, color: '#3268C6' },
    ]);
    setSelectedId(id);
  }

  function removeSelected() {
    if (!selectedId) return;
    setNodes((p) => p.filter((n) => n.id !== selectedId));
    setEdges((p) => p.filter((e) => e.from !== selectedId && e.to !== selectedId));
    setSelectedId(null);
  }

  function handlePointerMove(e: React.PointerEvent<SVGSVGElement>) {
    if (!dragging || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const x = Math.max(10, Math.min(rect.width - 170, e.clientX - rect.left - dragging.ox));
    const y = Math.max(10, Math.min(rect.height - 64, e.clientY - rect.top - dragging.oy));
    setNodes((p) => p.map((n) => (n.id === dragging.id ? { ...n, x, y } : n)));
  }

  function onNodeClick(id: string) {
    if (connectFrom) {
      if (connectFrom !== id && !edges.some((e) => e.from === connectFrom && e.to === id)) {
        setEdges((p) => [...p, { id: `e${Date.now()}`, from: connectFrom, to: id }]);
      }
      setConnectFrom(null);
    }
    setSelectedId(id);
  }

  function exportSvg() {
    if (!svgRef.current) return;
    const xml = new XMLSerializer().serializeToString(svgRef.current);
    const blob = new Blob([xml], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title.toLowerCase().replace(/\s+/g, '-') || 'blu-diagram'}.svg`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <ToolShell
      title={tx('Blu Diagram Canvas')}
      subtitle={tx('Drag nodes freely, connect workflows visually, export crisp vector SVG, or save to Blu Cloud.')}
      actions={
        <>
          <CloudSaveButton kind="diagrams" title={title} payload={{ title, nodes, edges }} />
          <button
            onClick={exportSvg}
            className="blu-btn-outline !py-1.5 !px-3 !text-xs"
          >
            <Download className="h-3.5 w-3.5" />{' '}{tx('Export SVG')}
          </button>
        </>
      }
    >
      <div className="blu-card overflow-hidden">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-blu-border bg-blu-canvas/70 px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="rounded-lg border border-blu-border bg-white px-3 py-1.5 text-sm font-bold text-blu-ink"
            />
            <button onClick={addNode} className="blu-btn-dark !py-2 !px-3.5 !text-xs">
              <Plus className="h-3.5 w-3.5" />{' '}{tx('Add Node')}
            </button>
            <button
              onClick={() => selectedId && setConnectFrom(connectFrom ? null : selectedId)}
              disabled={!selectedId}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                connectFrom
                  ? 'bg-blu-electric text-white'
                  : 'border border-blu-border bg-white text-blu-graphite disabled:opacity-40'
              }`}
            >
              <Link2 className="h-3.5 w-3.5" />
              {connectFrom ? tx('Click target node...') : tx('Connect Arrow')}
            </button>
          </div>

          {selected && (
            <div className="flex flex-wrap items-center gap-2">
              <input
                value={selected.label}
                onChange={(e) =>
                  setNodes((p) =>
                    p.map((n) => (n.id === selected.id ? { ...n, label: e.target.value } : n))
                  )
                }
                className="rounded-lg border border-blu-border bg-white px-3 py-1.5 text-xs font-semibold text-blu-ink"
              />
              {NODE_COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() =>
                    setNodes((p) =>
                      p.map((n) => (n.id === selected.id ? { ...n, color: c } : n))
                    )
                  }
                  className="h-6 w-6 rounded-full border-2 border-white shadow-sm"
                  style={{ backgroundColor: c }}
                />
              ))}
              <button
                onClick={removeSelected}
                className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                title={tx('Delete node')}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        {/* SVG Canvas */}
        <svg
          ref={svgRef}
          onPointerMove={handlePointerMove}
          onPointerUp={() => setDragging(null)}
          style={{
            backgroundImage: 'radial-gradient(rgba(22, 25, 30, 0.12) 1px, transparent 1px)',
            backgroundSize: '20px 20px',
          }}
          className="h-[480px] w-full select-none bg-white"
        >
          <defs>
            <marker
              id="blu-arrow"
              markerWidth="10"
              markerHeight="8"
              refX="9"
              refY="4"
              orient="auto"
            >
              <polygon points="0 0, 10 4, 0 8" fill="#505D6D" />
            </marker>
          </defs>

          {edges.map((e) => {
            const from = nodes.find((n) => n.id === e.from);
            const to = nodes.find((n) => n.id === e.to);
            if (!from || !to) return null;
            return (
              <line
                key={e.id}
                x1={from.x + 80}
                y1={from.y + 28}
                x2={to.x}
                y2={to.y + 28}
                stroke="#505D6D"
                strokeWidth="2.2"
                markerEnd="url(#blu-arrow)"
              />
            );
          })}

          {nodes.map((node) => {
            const isSelected = selectedId === node.id;
            return (
              <g
                key={node.id}
                transform={`translate(${node.x}, ${node.y})`}
                onClick={() => onNodeClick(node.id)}
                onPointerDown={(e) => {
                  const rect = svgRef.current?.getBoundingClientRect();
                  if (!rect) return;
                  setSelectedId(node.id);
                  setDragging({
                    id: node.id,
                    ox: e.clientX - rect.left - node.x,
                    oy: e.clientY - rect.top - node.y,
                  });
                }}
                className="cursor-grab active:cursor-grabbing"
              >
                <rect
                  width={160}
                  height={56}
                  rx={14}
                  fill={node.color}
                  stroke={isSelected ? '#3578F6' : 'transparent'}
                  strokeWidth={isSelected ? 3 : 0}
                />
                <text
                  x={80}
                  y={33}
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize="12"
                  fontWeight="700"
                  fontFamily="system-ui, sans-serif"
                >
                  {node.label.slice(0, 22)}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </ToolShell>
  );
}
