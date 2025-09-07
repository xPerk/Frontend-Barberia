import { Component, inject, OnInit, signal, HostListener } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { BarberService } from '../../core/services/barber.service';
import { ServiceService } from '../../core/services/service.service';
import { Barber, BarberService as IBarberService } from '../../shared/interfaces';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule, DecimalPipe],
  template: `
    <!-- Hero Section -->
    <section class="relative min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 overflow-hidden">
      <!-- Background Pattern -->
      <div class="absolute inset-0 bg-gradient-to-br from-slate-900/50 to-slate-800/50 opacity-30"></div>
      
      <!-- Navigation -->
      <nav class="relative z-20 flex items-center justify-between p-6 lg:px-8">
        <div class="flex items-center space-x-2">
          <div class="w-10 h-10 bg-gradient-to-r from-amber-400 to-orange-500 rounded-lg flex items-center justify-center">
            <svg class="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.94-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/>
            </svg>
          </div>
          <span class="text-2xl font-bold text-white">Calibarber</span>
        </div>
        
        <div class="hidden md:flex items-center space-x-8">
          <a href="#servicios" class="text-gray-300 hover:text-white transition-colors duration-200">Servicios</a>
          <a href="#barberos" class="text-gray-300 hover:text-white transition-colors duration-200">Barberos</a>
          <a href="#contacto" class="text-gray-300 hover:text-white transition-colors duration-200">Contacto</a>
          
          @if (!isAuthenticated()) {
            <div class="flex items-center space-x-4">
              <button 
                routerLink="/login"
                class="text-gray-300 hover:text-white transition-colors duration-200 px-4 py-2 rounded-lg hover:bg-slate-800">
                Iniciar Sesión
              </button>
              <button 
                routerLink="/register"
                class="bg-slate-700 text-white px-4 py-2 rounded-lg font-semibold hover:bg-slate-600 transition-all duration-200">
                Registrarse
              </button>
              <button 
                (click)="createTestUser()"
                class="bg-amber-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-amber-500 transition-all duration-200">
                Usuario Prueba
              </button>
            </div>
          } @else {
            <div class="relative">
              <button 
                (click)="toggleUserDropdown()"
                class="flex items-center space-x-2 text-gray-300 hover:text-white transition-colors duration-200 px-4 py-2 rounded-lg hover:bg-slate-800">
                <div class="w-8 h-8 bg-gradient-to-r from-amber-400 to-orange-500 rounded-full flex items-center justify-center">
                  <span class="text-white text-sm font-bold">{{ currentUser()?.firstName?.charAt(0) }}{{ currentUser()?.lastName?.charAt(0) }}</span>
                </div>
                <span>{{ currentUser()?.firstName }} {{ currentUser()?.lastName }}</span>
                <svg class="w-4 h-4 transition-transform duration-200" [class.rotate-180]="isUserDropdownOpen()" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
                </svg>
              </button>
              
              <!-- Dropdown Menu -->
              @if (isUserDropdownOpen()) {
                <div class="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-xl border border-gray-200 py-2 z-[9999]">
                  <!-- User Info -->
                  <div class="px-4 py-3 border-b border-gray-100">
                    <div class="flex items-center space-x-3">
                      <div class="w-10 h-10 bg-gradient-to-r from-amber-400 to-orange-500 rounded-full flex items-center justify-center">
                        <span class="text-white font-bold">{{ currentUser()?.firstName?.charAt(0) }}{{ currentUser()?.lastName?.charAt(0) }}</span>
                      </div>
                      <div>
                        <p class="text-sm font-semibold text-gray-900">{{ currentUser()?.firstName }} {{ currentUser()?.lastName }}</p>
                        <p class="text-xs text-gray-500">{{ currentUser()?.email }}</p>
                      </div>
                    </div>
                  </div>
                  
                  <!-- Menu Items -->
                  <div class="py-1">
                    <button 
                      (click)="navigateToProfile()"
                      class="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center space-x-3">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                      </svg>
                      <span>Mi Perfil</span>
                    </button>
                    
                    @if (authService.isBarber()) {
                      <button 
                        (click)="navigateToAppointments()"
                        class="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center space-x-3">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                        </svg>
                        <span>Historial de Citas</span>
                      </button>
                    }
                    
                    <button class="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center space-x-3">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3a2 2 0 012-2h4a2 2 0 012 2v4m-6 0h6m-6 0l-1 12a2 2 0 002 2h6a2 2 0 002-2L15 7"></path>
                      </svg>
                      <span>Mis Citas</span>
                    </button>
                    
                    <button class="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center space-x-3">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                      </svg>
                      <span>Historial</span>
                    </button>
                    
                    <div class="border-t border-gray-100 my-1"></div>
                    
                    <button class="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center space-x-3">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path>
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                      </svg>
                      <span>Configuración</span>
                    </button>
                    
                    <button 
                      (click)="logout()"
                      class="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center space-x-3">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path>
                      </svg>
                      <span>Cerrar Sesión</span>
                    </button>
                  </div>
                </div>
              }
            </div>
          }
          

        </div>
        
        <!-- Mobile Menu Button -->
        <button class="md:hidden text-white">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path>
          </svg>
        </button>
      </nav>
      
      <!-- Hero Content -->
      <div class="relative z-10 flex items-center justify-center min-h-[calc(100vh-100px)] px-6">
        <div class="text-center max-w-4xl mx-auto">
          <h1 class="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight">
            Tu Estilo,
            <span class="bg-gradient-to-r from-amber-400 to-orange-500 bg-clip-text text-transparent">
              Nuestra Pasión
            </span>
          </h1>
          <p class="text-xl md:text-2xl text-gray-300 mb-8 leading-relaxed">
            Descubre la experiencia definitiva en barbería. Cortes modernos, 
            técnicas tradicionales y el mejor servicio en un ambiente único.
          </p>
          <div class="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <button class="bg-gradient-to-r from-amber-400 to-orange-500 text-white px-8 py-4 rounded-lg font-semibold text-lg hover:from-amber-500 hover:to-orange-600 transition-all duration-200 transform hover:scale-105 shadow-lg">
              Reservar Ahora
            </button>
            <button class="border-2 border-white text-white px-8 py-4 rounded-lg font-semibold text-lg hover:bg-white hover:text-slate-900 transition-all duration-200">
              Ver Servicios
            </button>
          </div>
        </div>
      </div>
      
      <!-- Scroll Indicator -->
      <div class="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
        <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 14l-7 7m0 0l-7-7m7 7V3"></path>
        </svg>
      </div>
    </section>
    
    <!-- Services Section -->
    <section id="servicios" class="py-20 bg-white">
      <div class="max-w-7xl mx-auto px-6">
        <div class="text-center mb-16">
          <h2 class="text-4xl md:text-5xl font-bold text-slate-900 mb-4">
            Nuestros Servicios
          </h2>
          <p class="text-xl text-gray-600 max-w-2xl mx-auto">
            Ofrecemos una amplia gama de servicios profesionales para que luzcas tu mejor versión
          </p>
        </div>
        
        @if (isLoading()) {
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            @for (item of [1,2,3]; track item) {
              <div class="bg-white rounded-2xl shadow-xl p-8 border border-gray-100 animate-pulse">
                <div class="w-16 h-16 bg-gray-300 rounded-xl mb-6"></div>
                <div class="h-8 bg-gray-300 rounded mb-4"></div>
                <div class="h-16 bg-gray-300 rounded mb-6"></div>
                <div class="flex items-center justify-between">
                  <div class="h-8 bg-gray-300 rounded w-16"></div>
                  <div class="h-10 bg-gray-300 rounded w-20"></div>
                </div>
              </div>
            }
          </div>
        } @else {
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            @for (service of services(); track service.id) {
              <div class="bg-white rounded-2xl shadow-xl p-8 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border border-gray-100">
                <div class="w-16 h-16 bg-gradient-to-r from-amber-400 to-orange-500 rounded-xl flex items-center justify-center mb-6">
                  <span class="text-white text-2xl font-bold">{{ service.name.charAt(0) }}</span>
                </div>
                <h3 class="text-2xl font-bold text-slate-900 mb-4">{{ service.name }}</h3>
                <p class="text-gray-600 mb-6">{{ service.description }}</p>
                <div class="flex items-center justify-between">
                  <span class="text-3xl font-bold text-amber-500">{{ service.basePrice | number:'1.0-0' }}</span>
                  <button class="bg-slate-900 text-white px-4 py-2 rounded-lg hover:bg-slate-800 transition-colors duration-200">
                    Reservar
                  </button>
                </div>
              </div>
            } @empty {
              <div class="col-span-full text-center py-12">
                <p class="text-gray-500 text-lg">No hay servicios disponibles</p>
              </div>
            }
          </div>
        }
      </div>
    </section>
    
    <!-- About Section -->
    <section class="py-20 bg-slate-50">
      <div class="max-w-7xl mx-auto px-6">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 class="text-4xl md:text-5xl font-bold text-slate-900 mb-6">
              Más que una Barbería,
              <span class="text-amber-500">una Experiencia</span>
            </h2>
            <p class="text-lg text-gray-600 mb-6 leading-relaxed">
              En Calibarber combinamos la tradición de la barbería clásica con las técnicas más modernas. 
              Nuestro equipo de profesionales está comprometido con ofrecerte no solo un corte excepcional, 
              sino una experiencia memorable.
            </p>
            <div class="grid grid-cols-2 gap-6 mb-8">
              <div class="text-center">
                <div class="text-3xl font-bold text-amber-500 mb-2">500+</div>
                <div class="text-gray-600">Clientes Satisfechos</div>
              </div>
              <div class="text-center">
                <div class="text-3xl font-bold text-amber-500 mb-2">5+</div>
                <div class="text-gray-600">Años de Experiencia</div>
              </div>
            </div>
            <button class="bg-gradient-to-r from-amber-400 to-orange-500 text-white px-8 py-4 rounded-lg font-semibold hover:from-amber-500 hover:to-orange-600 transition-all duration-200 transform hover:scale-105">
              Conoce Nuestro Equipo
            </button>
          </div>
          
          <div class="relative">
            <div class="bg-gradient-to-r from-amber-400 to-orange-500 rounded-2xl p-8 text-white">
              <h3 class="text-2xl font-bold mb-4">¿Por qué elegirnos?</h3>
              <ul class="space-y-4">
                <li class="flex items-center space-x-3">
                  <svg class="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                  </svg>
                  <span>Barberos certificados y experimentados</span>
                </li>
                <li class="flex items-center space-x-3">
                  <svg class="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                  </svg>
                  <span>Productos premium y herramientas profesionales</span>
                </li>
                <li class="flex items-center space-x-3">
                  <svg class="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                  </svg>
                  <span>Ambiente relajado y acogedor</span>
                </li>
                <li class="flex items-center space-x-3">
                  <svg class="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                  </svg>
                  <span>Horarios flexibles y reservas online</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
    
    <!-- Barbers Section -->
    <section id="barberos" class="py-20 bg-slate-50">
      <div class="max-w-7xl mx-auto px-6">
        <div class="text-center mb-16">
          <h2 class="text-4xl md:text-5xl font-bold text-slate-900 mb-4">
            Nuestros Barberos
          </h2>
          <p class="text-xl text-gray-600 max-w-2xl mx-auto">
            Conoce a nuestro equipo de profesionales expertos en el arte de la barbería
          </p>
        </div>
        
        @if (isLoading()) {
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            @for (item of [1,2,3]; track item) {
              <div class="bg-white rounded-2xl shadow-xl p-8 animate-pulse">
                <div class="w-24 h-24 bg-gray-300 rounded-full mx-auto mb-6"></div>
                <div class="h-6 bg-gray-300 rounded mb-2"></div>
                <div class="h-4 bg-gray-300 rounded mb-4"></div>
                <div class="flex justify-center items-center mb-4">
                  <div class="flex space-x-1">
                    @for (star of [1,2,3,4,5]; track star) {
                      <div class="w-5 h-5 bg-gray-300 rounded"></div>
                    }
                  </div>
                  <div class="ml-2 h-4 bg-gray-300 rounded w-8"></div>
                </div>
                <div class="h-10 bg-gray-300 rounded"></div>
              </div>
            }
          </div>
        } @else {
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            @for (barber of barbers(); track barber.id) {
              <div class="bg-white rounded-2xl shadow-xl p-8 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2">
                <div class="w-24 h-24 bg-gradient-to-r from-amber-400 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-6">
                  <span class="text-white text-2xl font-bold">{{ barber.user.firstName.charAt(0) }}{{ barber.user.lastName.charAt(0) }}</span>
                </div>
                <h3 class="text-2xl font-bold text-slate-900 mb-2 text-center">{{ barber.user.firstName }} {{ barber.user.lastName }}</h3>
                <p class="text-gray-600 mb-4 text-center">{{ barber.specialties || 'Barbero profesional' }}</p>
                <div class="flex justify-center items-center mb-6">
                  <div class="flex text-yellow-400">
                    @for (star of [1,2,3,4,5]; track star) {
                      <svg class="w-5 h-5 fill-current" viewBox="0 0 20 20">
                        <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z"/>
                      </svg>
                    }
                  </div>
                  <span class="ml-2 text-gray-600">(5.0)</span>
                </div>
                <button class="w-full bg-slate-900 text-white py-3 rounded-lg hover:bg-slate-800 transition-colors duration-200 font-semibold">
                  Reservar con {{ barber.user.firstName }}
                </button>
              </div>
            } @empty {
              <div class="col-span-full text-center py-12">
                <p class="text-gray-500 text-lg">No hay barberos disponibles</p>
              </div>
            }
          </div>
        }
      </div>
    </section>
    
    <!-- CTA Section -->
    <section class="py-20 bg-slate-900">
      <div class="max-w-4xl mx-auto text-center px-6">
        <h2 class="text-4xl md:text-5xl font-bold text-white mb-6">
          ¿Listo para tu Nuevo Look?
        </h2>
        <p class="text-xl text-gray-300 mb-8">
          Reserva tu cita ahora y descubre por qué somos la barbería preferida de la ciudad
        </p>
        <button class="bg-gradient-to-r from-amber-400 to-orange-500 text-white px-12 py-4 rounded-lg font-semibold text-xl hover:from-amber-500 hover:to-orange-600 transition-all duration-200 transform hover:scale-105 shadow-lg">
          Reservar Mi Cita
        </button>
      </div>
    </section>
  `,
  styles: []
})
export class HomeComponent implements OnInit {
  protected authService = inject(AuthService);
  private barberService = inject(BarberService);
  private serviceService = inject(ServiceService);
  private router = inject(Router);

  // Signals para estado reactivo
  readonly isAuthenticated = this.authService.isAuthenticated;
  readonly currentUser = this.authService.currentUser;
  readonly barbers = signal<Barber[]>([]);
  readonly services = signal<IBarberService[]>([]);
  readonly isLoading = signal<boolean>(false);
  readonly isUserDropdownOpen = signal<boolean>(false);

  ngOnInit(): void {
    this.loadInitialData();
  }

  /**
   * Carga datos iniciales para la página
   */
  private loadInitialData(): void {
    this.isLoading.set(true);
    
    // Cargar barberos destacados (primeros 3)
    this.barberService.getAllBarbers(0, 3).subscribe({
      next: (response) => {
        this.barbers.set(response.content);
      },
      error: (error) => {
        console.error('Error cargando barberos:', error);
      }
    });

    // Cargar servicios populares (primeros 6)
    this.serviceService.getAllServices(0, 6).subscribe({
      next: (response) => {
        this.services.set(response.content);
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Error cargando servicios:', error);
        this.isLoading.set(false);
      }
    });
  }

  /**
   * Navega a la página de reservas
   */
  navigateToBooking(): void {
    // TODO: Implementar navegación a reservas
    console.log('Navegar a reservas');
  }

  /**
   * Navega a la página de servicios
   */
  navigateToServices(): void {
    // Implementar navegación a servicios
    console.log('Navegar a servicios');
  }

  logout(): void {
    this.authService.signOut();
    this.isUserDropdownOpen.set(false);
  }

  navigateToProfile(): void {
    console.log('Navegando al perfil...');
    console.log('Usuario autenticado:', this.authService.isAuthenticated());
    console.log('Es barbero:', this.authService.isBarber());
    console.log('Usuario actual:', this.authService.currentUser());
    
    this.isUserDropdownOpen.set(false);
    this.router.navigate(['/profile']).then(success => {
      console.log('Navegación exitosa:', success);
    }).catch(error => {
      console.error('Error en navegación:', error);
    });
  }

  navigateToAppointments(): void {
    this.isUserDropdownOpen.set(false);
    this.router.navigate(['/appointments']);
  }

  createTestUser(): void {
    this.authService.createTestBarberUser();
  }

  toggleUserDropdown(): void {
    this.isUserDropdownOpen.update(isOpen => !isOpen);
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event): void {
    const target = event.target as HTMLElement;
    const dropdown = target.closest('.relative');
    
    // Si el clic no fue dentro del dropdown, cerrarlo
    if (!dropdown && this.isUserDropdownOpen()) {
      this.isUserDropdownOpen.set(false);
    }
  }
}