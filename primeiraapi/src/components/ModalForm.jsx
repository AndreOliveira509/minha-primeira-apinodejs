import { useState, useEffect } from 'react';

const initialForm = { nome: '', idade: '', cidade: '' };

export function ModalForm({ open, onClose, onSubmit, editData, loading }) {
    const [form, setForm] = useState(initialForm);
    const [errors, setErrors] = useState({});

    const isEditing = Boolean(editData);

    useEffect(() => {
        if (open) {
            if (editData) {
                setForm({ nome: editData.nome, idade: String(editData.idade), cidade: editData.cidade });
            } else {
                setForm(initialForm);
            }
            setErrors({});
        }
    }, [open, editData]);

    function validate() {
        const errs = {};
        if (!form.nome.trim()) errs.nome = 'Nome é obrigatório';
        if (!form.idade || isNaN(Number(form.idade)) || Number(form.idade) <= 0)
            errs.idade = 'Informe uma idade válida';
        if (!form.cidade.trim()) errs.cidade = 'Cidade é obrigatória';
        return errs;
    }

    function handleChange(e) {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
        if (errors[name]) setErrors(prev => ({ ...prev, [name]: undefined }));
    }

    async function handleSubmit(e) {
        e.preventDefault();
        const errs = validate();
        if (Object.keys(errs).length) { setErrors(errs); return; }
        await onSubmit({ nome: form.nome.trim(), idade: Number(form.idade), cidade: form.cidade.trim() });
    }

    if (!open) return null;

    return (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
            <div className="modal">
                <div className="modal-header">
                    <span className="modal-title">
                        {isEditing ? '✏️ Editar Pessoa' : '➕ Nova Pessoa'}
                    </span>
                    <button className="modal-close" onClick={onClose} aria-label="Fechar">✕</button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="modal-body">
                        {isEditing && (
                            <div className="form-group">
                                <label className="form-label">Código</label>
                                <input className="form-input" value={editData.codigo} disabled />
                            </div>
                        )}

                        <div className="form-group">
                            <label className="form-label" htmlFor="nome">Nome Completo</label>
                            <input
                                id="nome"
                                name="nome"
                                className={`form-input${errors.nome ? ' error' : ''}`}
                                placeholder="Ex: João da Silva"
                                value={form.nome}
                                onChange={handleChange}
                                autoComplete="off"
                            />
                            {errors.nome && <span className="form-error">⚠ {errors.nome}</span>}
                        </div>

                        <div className="form-group">
                            <label className="form-label" htmlFor="idade">Idade</label>
                            <input
                                id="idade"
                                name="idade"
                                type="number"
                                min="1"
                                max="150"
                                className={`form-input${errors.idade ? ' error' : ''}`}
                                placeholder="Ex: 28"
                                value={form.idade}
                                onChange={handleChange}
                            />
                            {errors.idade && <span className="form-error">⚠ {errors.idade}</span>}
                        </div>

                        <div className="form-group">
                            <label className="form-label" htmlFor="cidade">Cidade</label>
                            <input
                                id="cidade"
                                name="cidade"
                                className={`form-input${errors.cidade ? ' error' : ''}`}
                                placeholder="Ex: São Paulo"
                                value={form.cidade}
                                onChange={handleChange}
                                autoComplete="off"
                            />
                            {errors.cidade && <span className="form-error">⚠ {errors.cidade}</span>}
                        </div>
                    </div>

                    <div className="modal-footer">
                        <button type="button" className="btn btn-ghost" onClick={onClose} disabled={loading}>
                            Cancelar
                        </button>
                        <button type="submit" className="btn btn-primary" disabled={loading}>
                            {loading ? '⏳ Salvando...' : isEditing ? '✔ Salvar Alterações' : '✔ Cadastrar'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
