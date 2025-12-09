import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import morgan from 'morgan';
import cors from 'cors';

const app = express();

app.use(express.json());
app.use(morgan('dev'));

app.use(cors({
  origin: 'http://localhost:4200',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.options('*', cors());

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log('Conectado ao MongoDB'))
  .catch((err) => console.error('Erro na conexão:', err.message));

const movimentacaoSchema = new mongoose.Schema(
  {
    descricao: { type: String, required: true, minlength: 2 },
    tipo: { type: String, required: true, enum: ['ENTRADA', 'SAIDA'] },
    categoria: { type: String, required: true },
    data: { type: Date, required: true },
    valor: { type: Number, required: true, min: 0 },
  },
  {
    timestamps: true,
    collection: 'movimentacoes'
  }
);

const Movimentacao = mongoose.model('Movimentacao', movimentacaoSchema);

app.get('/', (req, res) => {
  res.json({ msg: 'API Gestor Financeiro rodando' });
});

app.post('/movimentacoes', async (req, res) => {
  try {
    const mov = await Movimentacao.create(req.body);
    res.status(201).json(mov);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get('/movimentacoes', async (req, res) => {
  try {
    const movs = await Movimentacao.find().sort({ data: -1, createdAt: -1 });
    res.json(movs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/movimentacoes/:id', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'ID inválido' });
    }

    const mov = await Movimentacao.findById(req.params.id);
    if (!mov) return res.status(404).json({ error: 'Movimentação não encontrada' });

    res.json(mov);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/movimentacoes/:id', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id))
      return res.status(400).json({ error: 'ID inválido' });

    const mov = await Movimentacao.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!mov) return res.status(404).json({ error: 'Movimentação não encontrada' });

    res.json(mov);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete('/movimentacoes/:id', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id))
      return res.status(400).json({ error: 'ID inválido' });

    const mov = await Movimentacao.findByIdAndDelete(req.params.id);
    if (!mov) return res.status(404).json({ error: 'Movimentação não encontrada' });

    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/movimentacoes-saldo', async (req, res) => {
  try {
    const movs = await Movimentacao.find();

    const totalEntradas = movs
      .filter((m) => m.tipo === 'ENTRADA')
      .reduce((s, m) => s + m.valor, 0);

    const totalSaidas = movs
      .filter((m) => m.tipo === 'SAIDA')
      .reduce((s, m) => s + m.valor, 0);

    const saldo = totalEntradas - totalSaidas;

    res.json({ totalEntradas, totalSaidas, saldo });
  } catch (err) {
    console.error("Erro ao calcular saldo:", err);
    res.status(500).json({ error: 'Erro ao calcular saldo' });
  }
});

app.listen(process.env.PORT, () => {
  console.log(`Servidor rodando em http://localhost:${process.env.PORT}`);
});
