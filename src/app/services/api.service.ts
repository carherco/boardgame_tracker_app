import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Player, Game, Event, GameLocation, PlayersStats, AcquisitionType } from '../models/interfaces';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getBaseUrl(): string {
    return this.apiUrl;
  }


  identify(phone: string, name?: string, favoriteGames?: string, membershipId?: string, fullName?: string): Observable<Player | { status: string }> {
    return this.http.post<Player | { status: string }>(`${this.apiUrl}/identify`, { phone, name, favoriteGames, membershipId, fullName });
  }


  getEvents(): Observable<Event[]> {
    return this.http.get<Event[]>(`${this.apiUrl}/events`);
  }

  getPlayers(): Observable<Player[]> {
    return this.http.get<Player[]>(`${this.apiUrl}/players`);
  }

  createPlayer(adminPhone: string, player: { phone: string, name: string, fullName: string, membershipId: string, favoriteGames?: string }): Observable<Player> {
    return this.http.post<Player>(`${this.apiUrl}/players`, { admin_phone: adminPhone, ...player });
  }

  approvePlayer(adminPhone: string, playerPhone: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/players/approve`, {
      admin_phone: adminPhone,
      player_phone: playerPhone
    });
  }

  getLocations(): Observable<GameLocation[]> {
    return this.http.get<GameLocation[]>(`${this.apiUrl}/locations`);
  }

  getGlobalStats(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/stats/global`);
  }

  getMyStats(phone: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/stats/me?phone=${phone}`);
  }

  getPlayersStats(adminPhone: string, locationId?: number | null): Observable<PlayersStats> {
    const params: Record<string, string | number> = { admin_phone: adminPhone };
    if (locationId !== null && locationId !== undefined) {
      params['location_id'] = locationId;
    }
    return this.http.get<PlayersStats>(`${this.apiUrl}/stats/players`, { params });
  }

  getPlayerProfile(adminPhone: string, playerId: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/stats/players/${playerId}`, { params: { admin_phone: adminPhone } });
  }



  getActiveEvent(): Observable<Event> {
    return this.http.get<Event>(`${this.apiUrl}/events/active`);
  }

  getEventByToken(token: string): Observable<Event> {
    return this.http.get<Event>(`${this.apiUrl}/events/${token}`);
  }

  signupToEvent(token: string, phone: string, shiftIds?: number[]): Observable<any> {
    return this.http.post(`${this.apiUrl}/events/${token}/signup`, { phone, shift_ids: shiftIds });
  }

  checkIn(token: string, adminPhone: string, playerPhone: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/events/${token}/checkin`, {
      admin_phone: adminPhone,
      player_phone: playerPhone
    });
  }

  adminAddPlayerToEvent(token: string, adminPhone: string, playerId: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/events/${token}/admin-add-player`, {
      admin_phone: adminPhone,
      player_id: playerId
    });
  }


  getGames(): Observable<Game[]> {
    return this.http.get<Game[]>(`${this.apiUrl}/games`);
  }


  searchBgg(query: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/games/search?q=${query}`);
  }

  addGame(game: Partial<Game> & { phone?: string, admin_phone?: string, locationId?: number | null, acquiredAt?: string, acquisitionType?: AcquisitionType }): Observable<Game> {
    return this.http.post<Game>(`${this.apiUrl}/games/add`, game);
  }

  createEvent(event: any): Observable<Event> {
    return this.http.post<Event>(`${this.apiUrl}/events`, event);
  }

  changeSessionShift(adminPhone: string, sessionId: number, shiftId: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/games/session/${sessionId}/shift`, {
      admin_phone: adminPhone,
      shift_id: shiftId
    });
  }

  recordSession(data: { eventId: number, shiftId?: number, gameId: number, playerIds: number[], notes?: string, photos?: File[] }): Observable<any> {
    const formData = new FormData();
    formData.append('eventId', data.eventId.toString());
    if (data.shiftId) formData.append('shiftId', data.shiftId.toString());
    formData.append('gameId', data.gameId.toString());
    formData.append('playerIds', JSON.stringify(data.playerIds));
    if (data.notes) formData.append('notes', data.notes);
    if (data.photos) {
      data.photos.forEach(photo => formData.append('photos[]', photo));
    }
    return this.http.post(`${this.apiUrl}/games/session`, formData);
  }
}

