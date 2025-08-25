import React, { useEffect, useMemo, useState } from "react";
import "./TarefasPage.module.css";

const seed = () => ({
  //Cartões pré-criados
  backlog: [
    { id: "T-101", title: "Treinar input", tag: "Treino", priority: "baixa", assignee: "GR" },
    { id: "T-102", title: "Criar intenção", tag: "Criação", priority: "média", assignee: "GR" },
    { id: "T-103", title: "Problema no chatbot", tag: "Incidente", priority: "alta", assignee: "GR" },
  ],
  doing: [
    { id: "T-201", title: "Revisar intenção", tag: "Revisão", priority: "alta", assignee: "GR" },
  ],
  done: [
    { id: "T-301", title: "Melhorar intenção", tag: "Melhoria", priority: "média", assignee: "GR" },
  ],
});

const STORAGE_KEY = "csb_project_v1";

export default function Tarefas() {
  //Salvando e settando os cartões 
  const [board, setBoard] = useState(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : seed();
  });
  const [query, setQuery] = useState("");
  const [newTask, setNewTask] = useState({ title: "", tag: "Geral", priority: "média" });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(board));
  }, [board]);

  const counts = useMemo(() => ({
    backlog: board.backlog.length,
    doing: board.doing.length,
    done: board.done.length,
  }), [board]);

  // Configuração de arrastar e soltar os cartões
  const [draggingId, setDraggingId] = useState(null);

  const onDragStart = (e, cardId, fromCol) => {
    e.dataTransfer.setData("text/plain", JSON.stringify({ cardId, fromCol }));
    setDraggingId(cardId);
  };
  const onDragEnd = () => setDraggingId(null);

  const onDrop = (e, toCol) => {
    e.preventDefault();
    const data = e.dataTransfer.getData("text/plain");
    if (!data) return;
    const { cardId, fromCol } = JSON.parse(data);
    if (!cardId || !fromCol || fromCol === toCol) return;

    setBoard(prev => {
      const sourceList = [...prev[fromCol]];
      const idx = sourceList.findIndex(c => c.id === cardId);
      if (idx === -1) return prev;
      const [card] = sourceList.splice(idx, 1);
      const targetList = [...prev[toCol], card];
      return { ...prev, [fromCol]: sourceList, [toCol]: targetList };
    });
  };

  const onDragOver = (e) => {
    e.preventDefault();
  };

  const addTask = () => {
    if (!newTask.title.trim()) return;
    const id = generateId(newTask.title);
    const card = { id, title: newTask.title.trim(), tag: newTask.tag || "Geral", priority: newTask.priority || "média", assignee: "GR" };
    setBoard(prev => ({ ...prev, backlog: [...prev.backlog, card] }));
    setNewTask({ title: "", tag: newTask.tag, priority: newTask.priority });
  };

  const removeCard = (col, id) => {
    setBoard(prev => ({ ...prev, [col]: prev[col].filter(c => c.id !== id) }));
  };

  const filtered = (list) => {
    const q = query.toLowerCase();
    if (!q) return list;
    return list.filter(c =>
      c.id.toLowerCase().includes(q) ||
      c.title.toLowerCase().includes(q) ||
      (c.tag || "").toLowerCase().includes(q)
    );
  };

  return (
    <div className="app">
      <Topbar query={query} setQuery={setQuery} />
      <div className="container">
        <Sidebar />

        <main className="main">
          <Header counts={counts} />

          <section className="composer">
            <input
              className="input"
              placeholder="Adicionar nova tarefa (ex: Criar endpoint /tasks)"
              value={newTask.title}
              onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
              onKeyDown={(e) => e.key === "Enter" && addTask()}
            />
            <select className="select" value={newTask.tag} onChange={e => setNewTask({ ...newTask, tag: e.target.value })}>
              <option>Revisão</option>
              <option>Incidente</option>
              <option>Melhoria</option>
              <option>Treino</option>
              <option>Criação</option>
            </select>
            <select className="select" value={newTask.priority} onChange={e => setNewTask({ ...newTask, priority: e.target.value })}>
              <option value="baixa">Baixa</option>
              <option value="média">Média</option>
              <option value="alta">Alta</option>
            </select>
            <button className="btn" onClick={addTask}>Adicionar</button>
          </section>

          <section className="board">
            <Column
              title="Backlog"
              colKey="backlog"
              onDrop={onDrop}
              onDragOver={onDragOver}
              count={counts.backlog}
            >
              {filtered(board.backlog).map(card => (
                <Card
                  key={card.id}
                  data={card}
                  column="backlog"
                  onDragStart={onDragStart}
                  onDragEnd={onDragEnd}
                  dragging={draggingId === card.id}
                  onRemove={removeCard}
                />
              ))}
            </Column>

            <Column
              title="Em andamento"
              colKey="doing"
              onDrop={onDrop}
              onDragOver={onDragOver}
              count={counts.doing}
            >
              {filtered(board.doing).map(card => (
                <Card
                  key={card.id}
                  data={card}
                  column="doing"
                  onDragStart={onDragStart}
                  onDragEnd={onDragEnd}
                  dragging={draggingId === card.id}
                  onRemove={removeCard}
                />
              ))}
            </Column>

            <Column
              title="Concluído"
              colKey="done"
              onDrop={onDrop}
              onDragOver={onDragOver}
              count={counts.done}
            >
              {filtered(board.done).map(card => (
                <Card
                  key={card.id}
                  data={card}
                  column="done"
                  onDragStart={onDragStart}
                  onDragEnd={onDragEnd}
                  dragging={draggingId === card.id}
                  onRemove={removeCard}
                />
              ))}
            </Column>
          </section>
        </main>
      </div>
    </div>
  );
}

function Topbar({ query, setQuery }) {
  return (
    <header className="topbar">
      <div className="brand">
        <div className="logo">🤖</div>
        <div className="brand-info">
          <strong>Plataforma CSBs</strong>
          <span>O melhor para os melhores!</span>
        </div>
      </div>

      <div className="search">
        <input
          placeholder="Pesquisar por ID, título ou tag…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <div className="user">
        <span className="bell" title="Notificações">🔔</span>
        <div className="avatar" title="Você">GR</div>
      </div>
    </header>
  );
}

function Sidebar() {
  return (
    <aside className="sidebar">
      <NavItem active icon="🏷️" label="Tarefas" />
      <NavItem icon="🗂️" label="Boards" />
      <NavItem icon="📊" label="Talent Pool" />
    </aside>
  );
}

function NavItem({ icon, label, active }) {
  return (
    <div className={`nav-item ${active ? "active" : ""}`}>
      <span className="icon">{icon}</span>
      <span>{label}</span>
    </div>
  );
}

function Header({ counts }) {
  return (
    <div className="page-header">
      <h1>Tarefas</h1>
      <div className="stats">
        <Stat label="Backlog" value={counts.backlog} />
        <Stat label="Em andamento" value={counts.doing} />
        <Stat label="Concluído" value={counts.done} />
      </div>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="stat">
      <span className="stat-value">{value}</span>
      <span className="stat-label">{label}</span>
    </div>
  );
}

function Column({ title, colKey, count, onDrop, onDragOver, children }) {
  return (
    <div
      className="column"
      onDrop={(e) => onDrop(e, colKey)}
      onDragOver={onDragOver}
    >
      <div className="column-head">
        <span className="dot" data-col={colKey}></span>
        <h2>{title}</h2>
        <span className="chip">{count}</span>
      </div>
      <div className="cards">
        {children}
      </div>
    </div>
  );
}

function Card({ data, column, onDragStart, onDragEnd, dragging, onRemove }) {
  return (
    <div
      className={`card ${dragging ? "dragging" : ""}`}
      draggable
      onDragStart={(e) => onDragStart(e, data.id, column)}
      onDragEnd={onDragEnd}
    >
      <div className="card-top">
        <span className={`prio ${data.priority}`}></span>
        <span className="id">{data.id}</span>
        <button className="ghost" title="Remover" onClick={() => onRemove(column, data.id)}>✕</button>
      </div>
      <div className="title">{data.title}</div>
      <div className="meta">
        <span className="tag">{data.tag}</span>
        <div className="avatar small" title={data.assignee}>{data.assignee}</div>
      </div>
    </div>
  );
}

function generateId(title) {
  const prefix = title
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0].toUpperCase())
    .join("") || "TK";
  const rnd = Math.floor(Math.random() * 900 + 100);
  return `${prefix}-${rnd}`;
}
