import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Movimentacao {
  _id?: string;
  descricao: string;
  tipo: 'ENTRADA' | 'SAIDA';
  categoria: string;
  data: string;
  valor: number;
}

@Injectable({
  providedIn: 'root',
})
export class MovimentacoesService {
  private http = inject(HttpClient);
  private base = 'http://localhost:3000/movimentacoes';

  listar(): Observable<Movimentacao[]> {
    return this.http.get<Movimentacao[]>(this.base);
  }

  buscarPorId(id: string): Observable<Movimentacao> {
    return this.http.get<Movimentacao>(`${this.base}/${id}`);
  }

  criar(mov: Movimentacao): Observable<Movimentacao> {
    return this.http.post<Movimentacao>(this.base, mov);
  }

  atualizar(id: string, mov: Partial<Movimentacao>): Observable<Movimentacao> {
    return this.http.patch<Movimentacao>(`${this.base}/${id}`, mov);
  }

  excluir(id: string): Observable<any> {
    return this.http.delete(`${this.base}/${id}`);
  }

  saldo(): Observable<{ totalEntradas: number; totalSaidas: number; saldo: number }> {
    return this.http.get<{ totalEntradas: number; totalSaidas: number; saldo: number }>(
      'http://localhost:3000/movimentacoes-saldo'
    );
  }
}
