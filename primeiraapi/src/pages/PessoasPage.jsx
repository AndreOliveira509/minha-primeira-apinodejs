import { useState, useEffect, useMemo } from 'react';
import { getPessoas, createPessoa, updatePessoa, deletePessoa } from '../api/pessoas';
import { ModalForm } from '../components/ModalForm';
import { ToastContainer, useToast } from '../components/Toast';

const PAGE_SIZE = 8;

export default function PessoasPage() {
    const [pessoas, setPessoas] = useState([]);
    const [loadingList, setLoadingList] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [editData, setEditData] = useState(null);
    const [formLoading, setFormLoading] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleteLoading, setDeleteLoading] = useState(false);
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const { toasts, toast } = useToast();

    async function load() {
        setLoadingList(true);
        try {
            const data = await getPessoas();
            setPessoas(data);
        } catch {
            toast.error('Erro ao carregar pessoas. Verifique se a API está rodando.');
        } finally {
            setLoadingList(false);
        }
    }

    useEffect(() => { load(); }, []);

    // Filtered & paginated list
    const filtered = useMemo(() => {
        const q = search.toLowerCase();
        return pessoas.filter(p =>
            p.nome.toLowerCase().includes(q) ||
            p.cidade.toLowerCase().includes(q) ||
            String(p.codigo).includes(q) ||
            String(p.idade).includes(q)
        );
    }, [pessoas, search]);

    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const safePage = Math.min(page, totalPages);
    const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

    useEffect(() => { setPage(1); }, [search]);

    // Stats
    const avgAge = pessoas.length
        ? Math.round(pessoas.reduce((s, p) => s + p.idade, 0) / pessoas.length)
        : 0;
    const cidades = new Set(pessoas.map(p => p.cidade)).size;

    async function handleSubmit(data) {
        setFormLoading(true);
        try {
            if (editData) {
                const updated = await updatePessoa(editData.codigo, data);
                setPessoas(prev => prev.map(p => p.codigo === updated.codigo ? updated : p));
                toast.success(`${updated.nome} atualizado com sucesso!`);
            } else {
                const nova = await createPessoa(data);
                setPessoas(prev => [...prev, nova]);
                toast.success(`${nova.nome} cadastrado com sucesso!`);
            }
            setModalOpen(false);
            setEditData(null);
        } catch (err) {
            toast.error(err.message);
        } finally {
            setFormLoading(false);
        }
    }

    async function handleDelete() {
        if (!deleteTarget) return;
        setDeleteLoading(true);
        try {
            await deletePessoa(deleteTarget.codigo);
            setPessoas(prev => prev.filter(p => p.codigo !== deleteTarget.codigo));
            toast.success(`${deleteTarget.nome} removido com sucesso.`);
            setDeleteTarget(null);
        } catch (err) {
            toast.error(err.message);
        } finally {
            setDeleteLoading(false);
        }
    }

    function openEdit(pessoa) {
        setEditData(pessoa);
        setModalOpen(true);
    }

    function openNew() {
        setEditData(null);
        setModalOpen(true);
    }

    return (
        <div className="app-wrapper">
            {/* Navbar */}
            <nav className="navbar">
                <a className="navbar-brand" href="#">
                    <div className="navbar-icon">👥</div>
                    <div>
                        <span className="navbar-title">PessoasAPI</span>
                        <span className="navbar-subtitle">Gerenciamento de Pessoas</span>
                    </div>
                </a>
                <div className="navbar-badge">
                    <span className="dot" />
                    API Conectada
                </div>
            </nav>

            {/* Main */}
            <main className="main-content">
                {/* Page Header */}
                <div className="page-header">
                    <div className="page-header-inner">
                        <div>
                            <h1 className="page-title">
                                <span className="text-gradient">Catálogo</span> de Pessoas
                            </h1>
                            <p className="page-subtitle">Gerencie registros com total controle via API REST</p>
                        </div>
                        <button className="btn btn-primary" onClick={openNew}>
                            ＋ Nova Pessoa
                        </button>
                    </div>
                </div>

                {/* Stats */}
                <div className="stats-row">
                    <div className="stat-card">
                        <div className="stat-icon purple">👥</div>
                        <div>
                            <div className="stat-value text-gradient">{pessoas.length}</div>
                            <div className="stat-label">Total de Pessoas</div>
                        </div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon green">🔍</div>
                        <div>
                            <div className="stat-value" style={{ color: 'var(--accent)' }}>{filtered.length}</div>
                            <div className="stat-label">Resultados Filtrados</div>
                        </div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon blue">📍</div>
                        <div>
                            <div className="stat-value" style={{ color: 'var(--accent-2)' }}>{cidades}</div>
                            <div className="stat-label">Cidades</div>
                        </div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon pink">📊</div>
                        <div>
                            <div className="stat-value" style={{ color: 'var(--secondary)' }}>{avgAge}</div>
                            <div className="stat-label">Média de Idade</div>
                        </div>
                    </div>
                </div>

                {/* Controls */}
                <div className="controls-bar">
                    <div className="search-wrapper">
                        <span className="search-icon">🔍</span>
                        <input
                            className="search-input"
                            placeholder="Buscar por nome, cidade ou código..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />
                    </div>
                    <button className="btn btn-ghost" onClick={load} title="Recarregar">
                        🔄 Atualizar
                    </button>
                </div>

                {/* Table */}
                <div className="table-wrapper">
                    {loadingList ? (
                        <div className="loading-wrapper">
                            <div className="spinner" />
                            <span className="loading-text">Carregando pessoas...</span>
                        </div>
                    ) : (
                        <>
                            <div className="table-scroll">
                                <table>
                                    <thead>
                                        <tr>
                                            <th>#</th>
                                            <th>Nome</th>
                                            <th>Idade</th>
                                            <th>Cidade</th>
                                            <th>Ações</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {paginated.length === 0 ? (
                                            <tr>
                                                <td colSpan={5}>
                                                    <div className="empty-state">
                                                        <div className="empty-icon">🔍</div>
                                                        <div className="empty-title">Nenhuma pessoa encontrada</div>
                                                        <div className="empty-desc">
                                                            {search ? 'Tente outro termo de busca.' : 'Cadastre a primeira pessoa!'}
                                                        </div>
                                                    </div>
                                                </td>
                                            </tr>
                                        ) : (
                                            paginated.map(p => (
                                                <tr key={p.codigo}>
                                                    <td><span className="td-code">{p.codigo}</span></td>
                                                    <td className="td-name">{p.nome}</td>
                                                    <td><span className="td-age">🎂 {p.idade} anos</span></td>
                                                    <td className="td-city">📍 {p.cidade}</td>
                                                    <td>
                                                        <div className="td-actions">
                                                            <button
                                                                className="btn btn-ghost btn-icon"
                                                                title="Editar"
                                                                onClick={() => openEdit(p)}
                                                            >✏️</button>
                                                            <button
                                                                className="btn btn-danger btn-icon"
                                                                title="Excluir"
                                                                onClick={() => setDeleteTarget(p)}
                                                            >🗑️</button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            {/* Pagination */}
                            {filtered.length > PAGE_SIZE && (
                                <div className="pagination">
                                    <span className="pagination-info">
                                        Mostrando {Math.min((safePage - 1) * PAGE_SIZE + 1, filtered.length)}–
                                        {Math.min(safePage * PAGE_SIZE, filtered.length)} de {filtered.length}
                                    </span>
                                    <div className="pagination-controls">
                                        <button
                                            className="page-btn"
                                            onClick={() => setPage(p => Math.max(1, p - 1))}
                                            disabled={safePage === 1}
                                        >‹</button>
                                        {Array.from({ length: totalPages }, (_, i) => i + 1)
                                            .filter(n => n === 1 || n === totalPages || Math.abs(n - safePage) <= 1)
                                            .reduce((acc, n, i, arr) => {
                                                if (i > 0 && n - arr[i - 1] > 1) acc.push('…');
                                                acc.push(n);
                                                return acc;
                                            }, [])
                                            .map((item, i) =>
                                                item === '…'
                                                    ? <span key={`e${i}`} className="page-btn" style={{ cursor: 'default' }}>…</span>
                                                    : <button
                                                        key={item}
                                                        className={`page-btn${item === safePage ? ' active' : ''}`}
                                                        onClick={() => setPage(item)}
                                                    >{item}</button>
                                            )
                                        }
                                        <button
                                            className="page-btn"
                                            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                            disabled={safePage === totalPages}
                                        >›</button>
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </main>

            {/* Modal Cadastro/Edição */}
            <ModalForm
                open={modalOpen}
                onClose={() => { setModalOpen(false); setEditData(null); }}
                onSubmit={handleSubmit}
                editData={editData}
                loading={formLoading}
            />

            {/* Modal de Confirmação de Delete */}
            {deleteTarget && (
                <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setDeleteTarget(null)}>
                    <div className="modal">
                        <div className="modal-header">
                            <span className="modal-title">⚠️ Confirmar Exclusão</span>
                            <button className="modal-close" onClick={() => setDeleteTarget(null)}>✕</button>
                        </div>
                        <div className="modal-body">
                            <div className="confirm-content">
                                <div className="confirm-icon">🗑️</div>
                                <div className="confirm-title">Remover pessoa?</div>
                                <p className="confirm-desc">
                                    Você está prestes a remover <span className="confirm-name">{deleteTarget.nome}</span>.
                                    <br />Essa ação não pode ser desfeita.
                                </p>
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button className="btn btn-ghost" onClick={() => setDeleteTarget(null)} disabled={deleteLoading}>
                                Cancelar
                            </button>
                            <button className="btn btn-danger" onClick={handleDelete} disabled={deleteLoading}>
                                {deleteLoading ? '⏳ Removendo...' : '🗑️ Confirmar Exclusão'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <ToastContainer toasts={toasts} />
        </div>
    );
}
