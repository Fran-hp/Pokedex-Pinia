<script setup lang="ts">
import { onMounted, computed } from 'vue';
import { usePokemonStore } from './store';
import { 
  Heart, 
  Users, 
  Search, 
  Info, 
  X, 
  ChevronRight, 
  Plus, 
  Trash2,
  Loader2,
  Sword,
  Shield,
  Zap,
  Activity
} from 'lucide-vue-next';

const store = usePokemonStore();

onMounted(async () => {
  try {
    const response = await fetch('https://pokeapi.co/api/v2/pokemon?limit=151');
    const data = await response.json();
    
    const detailedData = await Promise.all(
      data.results.map(async (p: any) => {
        const res = await fetch(p.url);
        const detail = await res.json();
        return {
          id: detail.id,
          name: detail.name,
          types: detail.types.map((t: any) => t.type.name),
          image: detail.sprites.other['official-artwork'].front_default || detail.sprites.front_default,
          stats: {
            hp: detail.stats[0].base_stat,
            attack: detail.stats[1].base_stat,
            defense: detail.stats[2].base_stat,
            spAttack: detail.stats[3].base_stat,
            spDefense: detail.stats[4].base_stat,
            speed: detail.stats[5].base_stat,
          },
          height: detail.height,
          weight: detail.weight,
        };
      })
    );
    
    store.setAllPokemon(detailedData);
  } catch (error) {
    console.error('Error fetching Pokemon:', error);
  }
});

const POKEMON_TYPES = [
  'all', 'fire', 'water', 'grass', 'electric', 'ice', 'fighting', 'poison', 
  'ground', 'flying', 'psychic', 'bug', 'rock', 'ghost', 'dragon', 'dark', 'steel', 'fairy'
];

const TYPE_COLORS: Record<string, string> = {
  normal: 'bg-gray-400',
  fire: 'bg-orange-500',
  water: 'bg-blue-500',
  grass: 'bg-green-500',
  electric: 'bg-yellow-400',
  ice: 'bg-cyan-300',
  fighting: 'bg-red-700',
  poison: 'bg-purple-500',
  ground: 'bg-amber-600',
  flying: 'bg-indigo-300',
  psychic: 'bg-pink-500',
  bug: 'bg-lime-500',
  rock: 'bg-stone-500',
  ghost: 'bg-violet-700',
  dragon: 'bg-indigo-600',
  dark: 'bg-slate-700',
  steel: 'bg-zinc-400',
  fairy: 'bg-fuchsia-300',
  all: 'bg-slate-900'
};

const getPokemonById = (id: number) => store.allPokemon.find(p => p.id === id);
</script>

<template>
  <div class="min-h-screen bg-neutral-50 text-neutral-900 font-sans relative overflow-x-hidden">
    <!-- Header -->
    <header class="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-neutral-200">
      <div class="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <div 
          class="flex items-center gap-2 cursor-pointer group"
          @click="store.setFilterType('all'); store.setSearchQuery('')"
        >
          <div class="w-10 h-10 bg-rose-600 rounded-full flex items-center justify-center shadow-lg shadow-rose-200 group-active:scale-95 transition-transform">
            <div class="w-4 h-4 bg-white rounded-full border-2 border-neutral-800" />
          </div>
          <h1 class="text-xl font-bold tracking-tight text-neutral-800 hidden sm:block">PokeMaster Dex (Pinia)</h1>
        </div>
        
        <div class="flex-1 max-w-md mx-8">
          <div class="relative group">
            <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400 group-focus-within:text-rose-500 transition-colors" />
            <input 
              type="text" 
              placeholder="Buscar Pokémon..."
              class="w-full pl-10 pr-4 py-2 bg-neutral-100 rounded-full border-transparent focus:bg-white focus:ring-2 focus:ring-rose-500 outline-none transition-all text-sm"
              v-model="store.searchQuery"
            />
          </div>
        </div>

        <div class="flex items-center gap-2 md:gap-4">
          <button 
            @click="store.setDrawerTab('favorites')"
            class="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all hover:scale-105 active:scale-95"
            :class="store.drawerOpen && store.drawerTab === 'favorites' ? 'bg-rose-600 text-white shadow-md shadow-rose-100' : 'bg-rose-50 text-rose-600 hover:bg-rose-100'"
          >
            <Heart class="w-3.5 h-3.5" :class="store.drawerOpen && store.drawerTab === 'favorites' ? 'fill-current' : ''" />
            {{ store.favoriteCount }}
          </button>
          <button 
            @click="store.setDrawerTab('team')"
            class="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all hover:scale-105 active:scale-95"
            :class="store.drawerOpen && store.drawerTab === 'team' ? 'bg-blue-600 text-white shadow-md shadow-blue-100' : 'bg-blue-50 text-blue-600 hover:bg-blue-100'"
          >
            <Users class="w-3.5 h-3.5" />
            {{ store.teamCount }}/6
          </button>
        </div>
      </div>
    </header>

    <main class="max-w-7xl mx-auto flex flex-col lg:flex-row min-h-[calc(100vh-4rem)]">
      <!-- Sidebar Filters -->
      <aside class="w-full lg:w-64 p-4 border-b lg:border-b-0 lg:border-r border-neutral-200 overflow-y-auto max-h-[40vh] lg:max-h-none scrollbar-hide">
        <div class="space-y-6">
          <section>
            <h2 class="text-xs font-bold text-neutral-400 uppercase tracking-widest mb-3">Tipos</h2>
            <div class="flex flex-wrap lg:flex-col gap-2">
              <button
                v-for="type in POKEMON_TYPES"
                :key="type"
                @click="store.setFilterType(type as any)"
                class="px-3 py-1.5 rounded-lg text-sm capitalize transition-all flex items-center gap-2"
                :class="store.filterType === type 
                  ? 'bg-rose-600 text-white shadow-md shadow-rose-100' 
                  : 'bg-white hover:bg-neutral-100 text-neutral-600 border border-neutral-200'"
              >
                <div class="w-2 h-2 rounded-full" :class="TYPE_COLORS[type]" />
                {{ type === 'all' ? 'Todos' : type }}
              </button>
            </div>
          </section>
        </div>
      </aside>

      <!-- Content Area -->
      <section class="flex-1 p-4 md:p-8">
        <div v-if="store.loading" class="flex flex-col items-center justify-center py-32 gap-4">
          <Loader2 class="w-10 h-10 text-rose-600 animate-spin" />
          <p class="text-neutral-500 font-medium animate-pulse">Escaneando la hierba alta...</p>
        </div>
        <div v-else>
          <div class="flex items-center justify-between mb-8">
            <div>
              <h2 class="text-2xl font-bold capitalize">{{ store.filterType === 'all' ? 'Pokédex Nacional' : `Tipo ${store.filterType}` }}</h2>
              <p class="text-sm text-neutral-500">Mostrando {{ store.filteredPokemon.length }} Pokémon</p>
            </div>
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
            <div
              v-for="p in store.filteredPokemon"
              :key="p.id"
              @click="store.setSelectedPokemonId(p.id)"
              class="group relative bg-white rounded-3xl overflow-hidden border border-neutral-100 hover:border-rose-100 transition-all cursor-pointer shadow-sm hover:shadow-xl hover:shadow-rose-100/20"
            >
              <div class="h-32 flex items-center justify-center p-4 relative" :class="TYPE_COLORS[p.types[0]]" style="--tw-bg-opacity: 0.1;">
                <span class="absolute top-3 left-4 text-black/10 font-bold">#{{ p.id.toString().padStart(3, '0') }}</span>
                <img :src="p.image" :alt="p.name" class="w-24 h-24 object-contain transition-transform group-hover:scale-110 drop-shadow-md" />
                
                <div class="absolute top-2 right-2 flex flex-col gap-1">
                  <button 
                    @click.stop="store.toggleFavorite(p.id)"
                    class="p-1.5 rounded-full backdrop-blur-md transition-all"
                    :class="store.favorites.includes(p.id) ? 'bg-rose-500 text-white' : 'bg-white/80 text-neutral-400 opacity-0 group-hover:opacity-100 hover:bg-rose-50 hover:text-rose-500'"
                  >
                    <Heart class="w-3.5 h-3.5" :class="store.favorites.includes(p.id) ? 'fill-current' : ''" />
                  </button>
                </div>
              </div>
              <div class="p-4">
                <h3 class="font-bold text-neutral-800 capitalize truncate mb-2">{{ p.name }}</h3>
                <div class="flex gap-1">
                  <span v-for="t in p.types" :key="t" class="px-2 py-0.5 rounded text-[10px] font-bold text-white uppercase" :class="TYPE_COLORS[t]">
                    {{ t }}
                  </span>
                </div>
              </div>
              <div v-if="store.team.includes(p.id)" class="absolute bottom-2 right-2 flex items-center justify-center w-5 h-5 bg-blue-500 text-white rounded-full text-[10px]">
                <Users class="w-3 h-3" />
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>

    <!-- Side Drawer -->
    <Transition name="slide">
      <div v-if="store.drawerOpen" class="fixed inset-0 z-50 flex justify-end">
        <div @click="store.setDrawerOpen(false)" class="absolute inset-0 bg-black/40 backdrop-blur-sm" />
        <div class="relative w-full max-w-sm bg-white shadow-2xl flex flex-col h-full">
          <div class="p-6 border-b border-neutral-100 flex items-center justify-between">
            <div class="flex gap-4">
              <button 
                @click="store.setDrawerTab('favorites')"
                class="pb-2 text-sm font-bold transition-all border-b-2"
                :class="store.drawerTab === 'favorites' ? 'text-rose-600 border-rose-600' : 'text-neutral-400 border-transparent'"
              >
                Favoritos ({{ store.favoriteCount }})
              </button>
              <button 
                @click="store.setDrawerTab('team')"
                class="pb-2 text-sm font-bold transition-all border-b-2"
                :class="store.drawerTab === 'team' ? 'text-blue-600 border-blue-600' : 'text-neutral-400 border-transparent'"
              >
                Equipo ({{ store.teamCount }}/6)
              </button>
            </div>
            <button @click="store.setDrawerOpen(false)" class="p-2 hover:bg-neutral-100 rounded-lg transition-colors text-neutral-400">
              <X class="w-5 h-5" />
            </button>
          </div>

          <div class="flex-1 overflow-y-auto p-6 scrollbar-hide">
            <div class="space-y-4">
              <template v-if="store.drawerTab === 'favorites'">
                <div v-for="id in store.favorites" :key="id" class="group flex items-center gap-3 p-3 bg-neutral-50 rounded-2xl border border-transparent hover:border-neutral-200 transition-all">
                  <div class="w-12 h-12 bg-white rounded-xl p-1 shadow-sm cursor-pointer" @click="store.setSelectedPokemonId(id)">
                    <img :src="getPokemonById(id)?.image" class="w-full h-full object-contain" />
                  </div>
                  <div class="flex-1 min-w-0" @click="store.setSelectedPokemonId(id)">
                    <h4 class="text-sm font-bold text-neutral-800 capitalize truncate">{{ getPokemonById(id)?.name }}</h4>
                    <div class="flex items-center gap-1 mt-0.5">
                      <Heart class="w-4 h-4 fill-rose-500 text-rose-500" />
                      <span class="text-[10px] text-neutral-400 font-bold uppercase">#{{ id.toString().padStart(3, '0') }}</span>
                    </div>
                  </div>
                  <button @click="store.toggleFavorite(id)" class="p-2 hover:bg-white text-neutral-300 hover:text-rose-500 rounded-lg">
                    <Trash2 class="w-4 h-4" />
                  </button>
                </div>
                <div v-if="store.favoriteCount === 0" class="text-center py-12">
                  <p class="text-neutral-400 text-sm">Aún no tienes favoritos.</p>
                </div>
              </template>

              <template v-else>
                <div v-for="id in store.team" :key="id" class="group flex items-center gap-3 p-3 bg-neutral-50 rounded-2xl border border-transparent hover:border-neutral-200 transition-all">
                  <div class="w-12 h-12 bg-white rounded-xl p-1 shadow-sm cursor-pointer" @click="store.setSelectedPokemonId(id)">
                    <img :src="getPokemonById(id)?.image" class="w-full h-full object-contain" />
                  </div>
                  <div class="flex-1 min-w-0" @click="store.setSelectedPokemonId(id)">
                    <h4 class="text-sm font-bold text-neutral-800 capitalize truncate">{{ getPokemonById(id)?.name }}</h4>
                    <div class="flex items-center gap-1 mt-0.5">
                      <Users class="w-4 h-4 text-blue-500" />
                      <span class="text-[10px] text-neutral-400 font-bold uppercase">#{{ id.toString().padStart(3, '0') }}</span>
                    </div>
                  </div>
                  <button @click="store.removeFromTeam(id)" class="p-2 hover:bg-white text-neutral-300 hover:text-rose-500 rounded-lg">
                    <Trash2 class="w-4 h-4" />
                  </button>
                </div>
                <div v-if="store.teamCount === 0" class="text-center py-12">
                  <p class="text-neutral-400 text-sm">Tu equipo está vacío.</p>
                </div>
              </template>
            </div>
          </div>

          <div v-if="store.drawerTab === 'team'" class="p-6 bg-neutral-50 border-t border-neutral-100">
            <div class="flex items-center justify-between mb-2">
              <span class="text-xs font-bold text-neutral-400 uppercase">Capacidad del equipo</span>
              <span class="text-xs font-bold text-neutral-800">{{ store.teamCount }} / 6</span>
            </div>
            <div class="h-2 bg-neutral-200 rounded-full overflow-hidden">
              <div class="h-full bg-blue-600 transition-all duration-500" :style="{ width: `${(store.teamCount / 6) * 100}%` }" />
            </div>
          </div>
        </div>
      </div>
    </Transition>

    <!-- Detail Modal -->
    <Transition name="fade">
      <div v-if="store.selectedPokemonId && store.selectedPokemon" class="fixed inset-0 z-[60] flex items-center justify-center p-4">
        <div @click="store.setSelectedPokemonId(null)" class="absolute inset-0 bg-neutral-900/60 backdrop-blur-sm" />
        <div class="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden overflow-y-auto max-h-[90vh]">
          <button @click="store.setSelectedPokemonId(null)" class="absolute top-4 right-4 z-10 w-10 h-10 bg-black/5 hover:bg-black/10 rounded-full flex items-center justify-center backdrop-blur">
            <X class="w-5 h-5" />
          </button>

          <div class="h-64 flex items-center justify-center p-8 relative" :class="TYPE_COLORS[store.selectedPokemon.types[0]]">
            <div class="absolute top-8 left-8 text-white/20 text-8xl font-black">
              #{{ store.selectedPokemon.id.toString().padStart(3, '0') }}
            </div>
            <img :src="store.selectedPokemon.image" class="w-48 h-48 object-contain drop-shadow-2xl z-10" />
          </div>

          <div class="p-8">
            <div class="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
              <div>
                <h2 class="text-4xl font-black capitalize mb-2">{{ store.selectedPokemon.name }}</h2>
                <div class="flex gap-2">
                  <span v-for="t in store.selectedPokemon.types" :key="t" class="px-4 py-1 rounded-full text-xs font-bold text-white uppercase tracking-wider" :class="TYPE_COLORS[t]">
                    {{ t }}
                  </span>
                </div>
              </div>

              <div class="flex gap-2">
                <button 
                  @click="store.toggleFavorite(store.selectedPokemon.id)"
                  class="flex-1 md:flex-none px-6 py-3 rounded-2xl flex items-center justify-center gap-2 font-bold transition-all"
                  :class="store.favorites.includes(store.selectedPokemon.id) ? 'bg-rose-50 text-rose-600 border border-rose-200' : 'bg-neutral-100 hover:bg-neutral-200 text-neutral-600'"
                >
                  <Heart class="w-5 h-5" :class="store.favorites.includes(store.selectedPokemon.id) ? 'fill-current' : ''" />
                  {{ store.favorites.includes(store.selectedPokemon.id) ? "Favorito" : "Añadir a Favoritos" }}
                </button>
                <button 
                  :disabled="store.team.includes(store.selectedPokemon.id) || store.teamCount >= 6"
                  @click="store.addToTeam(store.selectedPokemon.id)"
                  class="flex-1 md:flex-none px-6 py-3 rounded-2xl flex items-center justify-center gap-2 font-bold transition-all"
                  :class="store.team.includes(store.selectedPokemon.id) ? 'bg-blue-50 text-blue-600 border border-blue-200' : store.teamCount >= 6 ? 'bg-neutral-50 text-neutral-300' : 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-200'"
                >
                  <Plus class="w-5 h-5" />
                  {{ store.team.includes(store.selectedPokemon.id) ? "En el equipo" : store.teamCount >= 6 ? "Equipo Lleno" : "Añadir al equipo" }}
                </button>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-12">
              <div>
                <h3 class="text-xs font-bold text-neutral-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                  <Activity class="w-4 h-4 text-rose-500" />
                  Estadísticas Base
                </h3>
                <div class="space-y-4">
                  <div v-for="(val, stat) in store.selectedPokemon.stats" :key="stat" class="space-y-1">
                    <div class="flex justify-between text-[10px] font-bold text-neutral-400 uppercase">
                      <span>{{ stat }}</span>
                      <span class="text-neutral-800">{{ val }}</span>
                    </div>
                    <div class="h-1.5 bg-neutral-100 rounded-full overflow-hidden">
                      <div class="h-full bg-rose-500 rounded-full" :style="{ width: `${(val / 255) * 100}%` }" />
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h3 class="text-xs font-bold text-neutral-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                  <Info class="w-4 h-4 text-blue-500" />
                  Información
                </h3>
                <div class="grid grid-cols-2 gap-4">
                  <div class="p-4 bg-neutral-50 rounded-2xl">
                    <p class="text-[10px] font-bold text-neutral-400 uppercase mb-1">Altura</p>
                    <p class="text-lg font-black">{{ store.selectedPokemon.height / 10 }} m</p>
                  </div>
                  <div class="p-4 bg-neutral-50 rounded-2xl">
                    <p class="text-[10px] font-bold text-neutral-400 uppercase mb-1">Peso</p>
                    <p class="text-lg font-black">{{ store.selectedPokemon.weight / 10 }} kg</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.slide-enter-active,
.slide-leave-active {
  transition: all 0.3s ease-out;
}

.slide-enter-from,
.slide-leave-to {
  transform: translateX(100%);
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.scrollbar-hide::-webkit-scrollbar {
  display: none;
}
.scrollbar-hide {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>
