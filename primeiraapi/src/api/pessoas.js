const BASE_URL = 'http://localhost:8080/pessoa';

export async function getPessoas() {
    const res = await fetch(BASE_URL);
    if (!res.ok) throw new Error('Erro ao buscar pessoas');
    return res.json();
}

export async function getPessoa(codigo) {
    const res = await fetch(`${BASE_URL}/${codigo}`);
    if (!res.ok) throw new Error('Pessoa não encontrada');
    return res.json();
}

export async function createPessoa(data) {
    const res = await fetch(BASE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });
    if (!res.ok) {
        const err = await res.json();
        throw new Error(err.mensagem || 'Erro ao cadastrar');
    }
    return res.json();
}

export async function updatePessoa(codigo, data) {
    const res = await fetch(`${BASE_URL}/${codigo}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });
    if (!res.ok) {
        const err = await res.json();
        throw new Error(err.mensagem || 'Erro ao atualizar');
    }
    return res.json();
}

export async function deletePessoa(codigo) {
    const res = await fetch(`${BASE_URL}/${codigo}`, {
        method: 'DELETE',
    });
    if (!res.ok) {
        const err = await res.json();
        throw new Error(err.mensagem || 'Erro ao deletar');
    }
    return res.json();
}
