import { defineStore } from 'pinia';
import { Pokemon, PokemonType } from './types';

export const usePokemonStore = defineStore('pokemon', {
  state: () => ({
    allPokemon: [] as Pokemon[],
    favorites: [] as number[],
    team: [] as number[],
    filterType: 'all' as PokemonType,
    searchQuery: '',
    selectedPokemonId: null as number | null,
    loading: true,
    drawerOpen: false,
    drawerTab: 'favorites' as 'favorites' | 'team',
  }),

  getters: {
    selectedPokemon: (state) => state.allPokemon.find(p => p.id === state.selectedPokemonId),
    
    filteredPokemon: (state) => {
      return state.allPokemon.filter((p) => {
        const matchesType = state.filterType === 'all' || p.types.includes(state.filterType);
        const matchesSearch = p.name.toLowerCase().includes(state.searchQuery.toLowerCase());
        return matchesType && matchesSearch;
      });
    },

    favoriteCount: (state) => state.favorites.length,
    teamCount: (state) => state.team.length,
  },

  actions: {
    setAllPokemon(pokemon: Pokemon[]) {
      this.allPokemon = pokemon;
      this.loading = false;
    },

    toggleFavorite(id: number) {
      const index = this.favorites.indexOf(id);
      if (index === -1) {
        this.favorites.push(id);
      } else {
        this.favorites.splice(index, 1);
      }
    },

    addToTeam(id: number) {
      if (this.team.length < 6 && !this.team.includes(id)) {
        this.team.push(id);
      }
    },

    removeFromTeam(id: number) {
      const index = this.team.indexOf(id);
      if (index !== -1) {
        this.team.splice(index, 1);
      }
    },

    setFilterType(type: PokemonType) {
      this.filterType = type;
    },

    setSearchQuery(query: string) {
      this.searchQuery = query;
    },

    setSelectedPokemonId(id: number | null) {
      this.selectedPokemonId = id;
    },

    setLoading(status: boolean) {
      this.loading = status;
    },

    setDrawerOpen(open: boolean) {
      this.drawerOpen = open;
    },

    setDrawerTab(tab: 'favorites' | 'team') {
      this.drawerTab = tab;
      this.drawerOpen = true;
    }
  }
});
