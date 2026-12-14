import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { Router, RouterModule } from '@angular/router';

import { GameLocation, Player } from '../../models/interfaces';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.css'
})
export class AdminComponent implements OnInit {
  newEvent = { title: '', date: '', time: '', location_id: '' };
  locations: GameLocation[] = [];
  selectedGameLocationId: number | null = null;
  gameSearchQuery: string = '';
  searchResults: any[] = [];
  // Player management
  players: Player[] = [];
  playerSearch: string = '';
  newPlayer = { name: '', fullName: '', phone: '', membershipId: '', favoriteGames: '' };
  nameManuallyEdited = false;
  createPlayerError = '';
  createPlayerSuccess = '';
  bggError: string = '';
  shifts: { name: string, date: string, time: string }[] = [];

  addShiftField() {
    this.shifts.push({
      name: '',
      date: this.newEvent.date || '',
      time: this.newEvent.time || '16:00'
    });
  }

  removeShiftField(index: number) {
    this.shifts.splice(index, 1);
  }

  constructor(
    private api: ApiService,
    private auth: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    if (!this.auth.isAdmin()) {
      this.router.navigate(['/']);
      return;
    }
    this.api.getLocations().subscribe(data => {
      this.locations = data;
    });
    this.loadPlayers();
  }

  loadPlayers() {
    this.api.getPlayers().subscribe(data => {
      this.players = data;
    });
  }

  onApprovePlayer(playerPhone: string) {
    const admin = this.auth.getCurrentUser();
    if (!admin) return;

    this.api.approvePlayer(admin.phone, playerPhone).subscribe(() => {
      this.loadPlayers();
    });
  }


  onCreateEvent() {
    this.api.createEvent({
        ...this.newEvent,
        shifts: this.shifts,
        admin_phone: this.auth.getCurrentUser()?.phone
    }).subscribe(() => {
      this.router.navigate(['/']);
    });
  }
  // Create a new player from the admin form
  onCreatePlayer(): void {
    this.createPlayerError = '';
    this.createPlayerSuccess = '';
    if (!this.newPlayer.phone || !this.newPlayer.name || !this.newPlayer.fullName || !this.newPlayer.membershipId) {
      this.createPlayerError = 'Rellena nombre completo, nombre, teléfono y número de socio';
      return;
    }
    const admin = this.auth.getCurrentUser();
    if (!admin) return;
    this.api.createPlayer(admin.phone, this.newPlayer).subscribe({
      next: player => {
        this.players = [...this.players, player];
        this.createPlayerSuccess = `${player.name} dado de alta ✅`;
        this.newPlayer = { name: '', fullName: '', phone: '', membershipId: '', favoriteGames: '' };
        this.nameManuallyEdited = false;
        setTimeout(() => this.createPlayerSuccess = '', 3000);
      },
      error: err => {
        this.createPlayerError = err.error?.error || 'Error al dar de alta el jugador';
      }
    });
  }

  onFullNameChange(fullName: string): void {
    if (!this.nameManuallyEdited) {
      this.newPlayer.name = fullName;
    }
  }

  get filteredPlayers(): Player[] {
    if (!this.playerSearch) return [];
    const term = this.playerSearch.toLowerCase();
    return this.players.filter(p =>
      p.name.toLowerCase().includes(term) ||
      p.membershipId.toLowerCase().includes(term)
    );
  }
  onSearchGames() {
    if (!this.gameSearchQuery) return;
    this.bggError = '';
    this.searchResults = [];
    this.api.searchBgg(this.gameSearchQuery).subscribe({
      next: (data) => {
        this.searchResults = data;
      },
      error: (err) => {
        console.error('BGG search error:', err);
        if (err.status === 401 || err.status === 403) {
          this.bggError = err.error?.message || 'BoardGameGeek requiere autenticación mediante Token de API.';
        } else {
          this.bggError = 'Error al buscar en BoardGameGeek. Por favor, comprueba tu conexión.';
        }
      }
    });
  }

  onAddGame(gameData: any) {
    this.bggError = '';
    const admin = this.auth.getCurrentUser();
    if (!admin) return;

    this.api.addGame({
      ...gameData,
      admin_phone: admin.phone,
      locationId: this.selectedGameLocationId
    }).subscribe({
      next: () => {
        alert(this.selectedGameLocationId ? 'Juego asociado a la sede' : 'Juego añadido a tu colección personal');
        this.searchResults = [];
        this.gameSearchQuery = '';
      },
      error: (err) => {
        alert('Error al añadir el juego: ' + (err.error?.message || err.message));
      }
    });
  }
}
