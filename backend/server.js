const path = require('node:path');
require('dotenv').config({ path: path.join(__dirname, '.env'), quiet: true });
const express = require('express');
const pool = require('./database/conexao');
const corsMiddleware = require('./middlewares/corsMiddleware');

const authRoutes = require('./routes/authRoutes');
const alunosRoutes = require('./routes/alunosRoutes');
const boletimRoutes = require('./routes/boletimRoutes');
const faltasRoutes = require('./routes/faltasRoutes');
const documentosRoutes = require('./routes/documentosRoutes');
const avisosRoutes = require('./routes/avisosRoutes');

const app = express();
const PORTA = Number(process.env.PORT || 3000);

app.disable('x-powered-by');
app.use(corsMiddleware);
app.use(express.json({ limit: '200kb' }));

// Rotas da API
app.use('/auth', authRoutes);
app.use('/api/auth', authRoutes);

app.use('/alunos', alunosRoutes);
app.use('/api/alunos', alunosRoutes);

app.use('/boletim', boletimRoutes);
app.use('/api/boletim', boletimRoutes);

app.use('/faltas', faltasRoutes);
app.use('/api/faltas', faltasRoutes);

app.use('/documentos', documentosRoutes);
app.use('/api/documentos', documentosRoutes);

app.use('/avisos', avisosRoutes);
app.use('/api/avisos', avisosRoutes);

// Servir arquivos estáticos da pasta frontend
app.get('/', (req, res) => {
    res.redirect('/login.html');
});
app.use(express.static(path.join(__dirname, '..', 'frontend')));

app.use((req, res) => {
    res.status(404).json({ mensagem: 'Rota não encontrada na API.' });
});

app.use((erro, req, res, next) => {
    if (res.headersSent) return next(erro);
    console.error('Erro na API:', erro.message);
    res.status(erro.status || 500).json({
        mensagem: erro.message || 'Erro interno no servidor.'
    });
});

async function iniciar() {
    if (!process.env.JWT_SECRET || process.env.JWT_SECRET.trim().length < 16) {
        console.error('ERRO DE CONFIGURAÇÃO: Defina JWT_SECRET (mínimo 16 caracteres) no arquivo backend/.env antes de iniciar.');
        process.exit(1);
    }
    if (!process.env.CODIGO_DIRETORIA || process.env.CODIGO_DIRETORIA.trim().length < 6) {
        console.error('ERRO DE CONFIGURAÇÃO: Defina CODIGO_DIRETORIA de forma privada no arquivo backend/.env antes de iniciar.');
        process.exit(1);
    }

    try {
        await pool.execute('SELECT 1');
        console.log('Conexão com MySQL (sistema_escolar) estabelecida com sucesso!');
    } catch (erro) {
        console.warn('Aviso: Banco MySQL ainda não acessível (' + erro.message + ').');
    }

    app.listen(PORTA, () => {
        console.log('============================================================');
        console.log('EduPortal — Sistema Escolar ativo em: http://localhost:' + PORTA);
        console.log('============================================================');
    });
}

if (require.main === module) iniciar();
module.exports = app;