import { createRouter, createWebHashHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import LoadCharacter from '../views/LoadCharacter.vue'
import PlayerView from '../views/PlayerView.vue'
import NotesView from '../views/NotesView.vue'
import SpellListView from '../views/SpellListView.vue'
import SpellView from '../views/SpellView.vue'
import CreateCharacter from '../views/CreateCharacter.vue'
import SpellDebug from '../views/SpellDebug.vue'
import NotFound from '@/views/NotFound.vue'
import AboutView from '@/views/AboutView.vue'
import { magicDice } from '@/assets/md_magicdie'

const routes = [
    {
        path: '/',
        name: 'home',
        component: HomeView
    },
    {
        path: '/load',
        name: 'load',
        component: LoadCharacter
    },
    {
        path: '/create',
        name: 'create',
        component: CreateCharacter
    },
    {
        path: '/about',
        name: "about",
        component: AboutView
    },
    {
        path: '/player/:id',
        name: 'player',
        component: PlayerView
    },
    {
        path: '/player/:id/notes',
        name: 'notebook',
        component: NotesView
    },
    {
        path: '/player/:id/spells',
        name: 'spellbook',
        component: SpellListView
    },
    {
        path: '/player/:id/spell/:spell',
        name: 'spell',
        component: SpellView
    },
    {
        path: '/player/:id/spells/debug',
        name: 'spell debug',
        component: SpellDebug
    },
    {
        path: '/:catchAll(.*)',
        name: "404 not found",
        component: NotFound
    }
]

const router = createRouter({
    history: createWebHashHistory(),
    routes,
    scrollBehavior(to, from, savedPosition) {
        // always scroll to top
        return { top: 0 }
    }
})

// Redirect legacy player URLs that contain unslugified characters (e.g. "/player/mel-/-hades")
router.beforeEach((to) => {
    if (to.name === '404 not found' && to.path.startsWith('/player/')) {
        let match;
        let cleanPath = null;

        if ((match = to.path.match(/^\/player\/(.+)\/spells\/debug\/?$/))) {
            cleanPath = `/player/${magicDice.slugify(match[1])}/spells/debug`;
        } else if ((match = to.path.match(/^\/player\/(.+)\/notes\/?$/))) {
            cleanPath = `/player/${magicDice.slugify(match[1])}/notes`;
        } else if ((match = to.path.match(/^\/player\/(.+)\/spells\/?$/))) {
            cleanPath = `/player/${magicDice.slugify(match[1])}/spells`;
        } else if ((match = to.path.match(/^\/player\/(.+)\/spell\/(.+?)\/?$/))) {
            cleanPath = `/player/${magicDice.slugify(match[1])}/spell/${magicDice.slugify(match[2])}`;
        } else if ((match = to.path.match(/^\/player\/(.+?)\/?$/))) {
            cleanPath = `/player/${magicDice.slugify(match[1])}`;
        }

        if (cleanPath && cleanPath !== to.path) {
            return { path: cleanPath, replace: true };
        }
    }
})

export default router
