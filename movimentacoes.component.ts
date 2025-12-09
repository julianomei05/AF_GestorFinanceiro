import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgClass, CurrencyPipe, DatePipe } from '@angular/common';

import {
  Movimentacao,
  MovimentacoesService,
} from '../services/movimentacoes';

@Component({
  selector: 'app-movimentacoes',
  standalone: true,
  imports: [FormsModule, CurrencyPipe, DatePipe],
  templateUrl: './movimentacoes.component.html', styleUrl: './movimentacoes.component.css',
})
export class MovimentacoesComponent implements OnInit {
  private api = inject(MovimentacoesService);

  movimentacoes: Movimentacao[] = [];
  carregando = false;
  salvando = false;
  erro = '';

  idEditando: string | null = null;
  descricao = '';
  tipo: 'ENTRADA' | 'SAIDA' | '' = '';
  categoria = '';
  data = '';
  valor: number | null = null;

  filtroCategoria = '';
  filtroTipo: 'ENTRADA' | 'SAIDA' | '' = '';

  saldoAtual = 0;
  totalEntradas = 0;
  totalSaidas = 0;

  ngOnInit(): void {
    this.carregar();
    this.carregarSaldo();
  }

  carregar() {
    this.carregando = true;
    this.api.listar().subscribe({
      next: (xs) => {
        this.movimentacoes = xs;
        this.carregando = false;
      },
      error: (e: any) => {
        this.erro = e.message ?? 'Falha ao carregar movimentações';
        this.carregando = false;
      },
    });
  }

  carregarSaldo() {
    this.api.saldo().subscribe({
      next: (s) => {
        this.totalEntradas = s.totalEntradas;
        this.totalSaidas = s.totalSaidas;
        this.saldoAtual = s.saldo;
      },
      error: (e: any) => {
        this.erro = e.message ?? 'Erro ao carregar saldo';
      },
    });
  }

  limparForm() {
    this.idEditando = null;
    this.descricao = '';
    this.tipo = '';
    this.categoria = '';
    this.data = '';
    this.valor = null;
  }

  editar(m: Movimentacao) {
    this.idEditando = m._id ?? null;
    this.descricao = m.descricao;
    this.tipo = m.tipo;
    this.categoria = m.categoria;
    this.data = m.data.substring(0, 10);
    this.valor = m.valor;
  }

  salvar() {
    if (!this.descricao || !this.tipo || !this.categoria || !this.data || this.valor == null) {
      this.erro = 'Preencha todos os campos.';
      return;
    }

    const mov: Movimentacao = {
      descricao: this.descricao,
      tipo: this.tipo as 'ENTRADA' | 'SAIDA',
      categoria: this.categoria,
      data: this.data,
      valor: this.valor,
    };

    this.salvando = true;

    const obs = this.idEditando
      ? this.api.atualizar(this.idEditando, mov)
      : this.api.criar(mov);

    obs.subscribe({
      next: () => {
        this.salvando = false;
        this.limparForm();
        this.carregar();
        this.carregarSaldo();
      },
      error: (e: any) => {
        this.erro = e.message ?? 'Erro ao salvar movimentação';
        this.salvando = false;
      },
    });
  }

  excluir(id?: string) {
    if (!id) return;

    this.api.excluir(id).subscribe({
      next: () => {
        this.carregar();
        this.carregarSaldo();
      },
      error: (e: any) => {
        this.erro = e.message ?? 'Erro ao excluir movimentação';
      },
    });
  }

  get movimentacoesFiltradas(): Movimentacao[] {
    return this.movimentacoes.filter((m) => {
      const filtroCategoriaOk =
        !this.filtroCategoria ||
        m.categoria.toLowerCase().includes(this.filtroCategoria.toLowerCase());

      const filtroTipoOk = !this.filtroTipo || m.tipo === this.filtroTipo;

      return filtroCategoriaOk && filtroTipoOk;
    });
  }
}
