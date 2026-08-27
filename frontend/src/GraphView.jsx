import React, { useMemo } from "react";
import { C } from "./theme";

/**
 * Grafo delle relazioni tra i Quaderni: derivato interamente dai dati già
 * presenti nello snapshot (ogni item porta con sé il proprio array
 * "relations"), senza alcuna chiamata live alla Transmedia Library — coerente
 * con la natura statica di questa app.
 */
export default function GraphView({ items, onNavigate }) {
  const { nodes, edges, size } = useMemo(() => {
    const ids = new Set(items.map((it) => it.id));
    const count = items.length || 1;
    const radius = Math.max(200, count * 9);
    const graphSize = radius * 2 + 140;
    const center = graphSize / 2;
    const nodeList = items.map((it, i) => {
      const angle = (i / count) * Math.PI * 2;
      return {
        id: it.id,
        title: it.title,
        x: center + radius * Math.cos(angle),
        y: center + radius * Math.sin(angle),
      };
    });
    const seen = new Set();
    const edgeList = [];
    for (const it of items) {
      for (const r of it.relations || []) {
        if (!ids.has(r.target_id) || r.target_id === it.id) continue;
        const key = [it.id, r.target_id].sort((a, b) => a - b).join("-");
        if (seen.has(key)) continue;
        seen.add(key);
        edgeList.push({ id: key, from: it.id, to: r.target_id, confirmed: r.confirmed });
      }
    }
    return { nodes: nodeList, edges: edgeList, size: graphSize };
  }, [items]);

  const nodeById = useMemo(() => Object.fromEntries(nodes.map((n) => [n.id, n])), [nodes]);

  if (items.length === 0) {
    return <div style={{ color: C.textFaint, fontSize: 12.5 }}>Nessun elemento da visualizzare nel grafo.</div>;
  }

  return (
    <div style={{ overflow: "auto" }}>
      <svg width={size} height={size} style={{ maxWidth: "100%" }}>
        {edges.map((e) => {
          const a = nodeById[e.from];
          const b = nodeById[e.to];
          if (!a || !b) return null;
          return (
            <line
              key={e.id}
              x1={a.x} y1={a.y} x2={b.x} y2={b.y}
              stroke={e.confirmed ? "rgba(52,211,153,0.5)" : "rgba(255,255,255,0.15)"}
              strokeWidth={e.confirmed ? 1.6 : 1}
            />
          );
        })}
        {nodes.map((n) => (
          <g key={n.id} transform={`translate(${n.x},${n.y})`} style={{ cursor: "pointer" }} onClick={() => onNavigate(n.id)}>
            <circle r={10} fill="#1d1a26" stroke={C.panelBorderHi} strokeWidth={1.5} />
            <text x={0} y={22} textAnchor="middle" fontSize={10.5} fill={C.textDim} fontFamily="ui-monospace, monospace">
              {(n.title || "").slice(0, 18)}
            </text>
          </g>
        ))}
      </svg>
      {edges.length === 0 && (
        <div style={{ color: C.textFaint, fontSize: 12.5, marginTop: 10 }}>Nessuna relazione trovata tra gli elementi visibili.</div>
      )}
    </div>
  );
}
