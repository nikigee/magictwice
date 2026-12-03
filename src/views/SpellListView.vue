<template>
    <NavBar class="shadow" />
    <div class="banner-img d-print-none" id="spellbanner">
        <div class="banner"></div>
    </div>
    <div class="container spell-view pt-3">
        <h1 class="display-4 spell-heading mb-2">Spells</h1>

        <!-- Neat Toolbar Under Spells -->
        <div class="spell-toolbar d-flex flex-wrap align-items-center gap-2 mb-3 d-print-none">
            <button type="button"
                class="btn spell-toolbar-btn spell-toolbar-btn-primary d-inline-flex align-items-center gap-2 rounded-1"
                data-bs-toggle="modal" data-bs-target="#createSpellModal" @click="openCreateModal">
                <i class="bi bi-plus-lg"></i>
                <span>Add Spell</span>
            </button>

            <div class="dropdown" :class="{ 'has-active-filter': filterPrepared || filterRitual }">
                <button type="button" class="btn spell-toolbar-btn d-inline-flex align-items-center gap-2 rounded-1"
                    data-bs-toggle="dropdown" data-bs-auto-close="outside" id="spellSettings" aria-expanded="false">
                    <i class="bi bi-sliders"></i>
                    <span>Filter</span>
                    <span v-if="(filterPrepared ? 1 : 0) + (filterRitual ? 1 : 0) > 0"
                        class="badge rounded-1 bg-primary text-dark fw-bold ms-1">
                        {{ (filterPrepared ? 1 : 0) + (filterRitual ? 1 : 0) }}
                    </span>
                </button>
                <ul class="dropdown-menu spell-dropdown-menu shadow rounded-1 py-1" aria-labelledby="spellSettings">
                    <li class="dropdown-header text-uppercase small fw-bold text-body-secondary px-3 py-1">
                        Filter Spells
                    </li>
                    <li>
                        <button type="button"
                            class="dropdown-item d-flex align-items-center justify-content-between gap-3 py-2 px-3"
                            @click="toggleFilter('prepared', $event)">
                            <span class="d-flex align-items-center gap-2">
                                <i class="bi"
                                    :class="filterPrepared ? 'bi-check-square-fill text-primary' : 'bi-square text-secondary'"></i>
                                <span>Prepared spells</span>
                            </span>
                            <span class="badge rounded-1 bg-secondary bg-opacity-25 text-body-secondary">
                                {{ $md.ply.magic.getPreparedSpells().length }}
                            </span>
                        </button>
                    </li>
                    <li>
                        <button type="button"
                            class="dropdown-item d-flex align-items-center justify-content-between gap-3 py-2 px-3"
                            @click="toggleFilter('ritual', $event)">
                            <span class="d-flex align-items-center gap-2">
                                <i class="bi"
                                    :class="filterRitual ? 'bi-check-square-fill text-primary' : 'bi-square text-secondary'"></i>
                                <span>Ritual spells</span>
                            </span>
                        </button>
                    </li>
                    <li v-show="filterPrepared || filterRitual">
                        <hr class="dropdown-divider my-1" />
                    </li>
                    <li v-show="filterPrepared || filterRitual">
                        <button type="button"
                            class="dropdown-item d-flex align-items-center gap-2 py-2 px-3 text-body-secondary small"
                            @click="clearFilters($event)">
                            <i class="bi bi-arrow-counterclockwise"></i>
                            <span>Reset filters</span>
                        </button>
                    </li>
                </ul>
            </div>

            <!-- Active Filter Indicators -->
            <div v-if="filterPrepared || filterRitual" class="d-flex flex-wrap align-items-center gap-2 ms-sm-2">
                <span v-if="filterPrepared" class="filter-chip rounded-1 d-inline-flex align-items-center gap-1"
                    @click="toggleFilter('prepared', $event)">
                    Prepared ({{ $md.ply.magic.getPreparedSpells().length }})
                    <i class="bi bi-x"></i>
                </span>
                <span v-if="filterRitual" class="filter-chip rounded-1 d-inline-flex align-items-center gap-1"
                    @click="toggleFilter('ritual', $event)">
                    Ritual
                    <i class="bi bi-x"></i>
                </span>
            </div>
        </div>
        <!-- no spells? -->
        <div class="mt-2" v-if="$md.ply.magic.spells.size == 0">
            <p class="lead text-body-secondary">Your character doesn't have any spells.</p>
        </div>
        <div class="spell-table mb-5 mt-4">
            <div v-for="group in getSpellsByLevel($md.ply.magic.spells)" :key="group[0]">
                <h3 class="text-capitalize h5">{{ group[0] }} Level</h3>
                <hr class="m-0 mb-2" />
                <ul class="list-group list-group-flush mb-3">
                    <!-- Table Header -->
                    <div class="px-3">
                        <div class="row lato-bold text-uppercase" style="font-size: 13px">
                            <div class="col">Name</div>
                            <div class="col">Casting Time</div>
                            <div class="col d-none d-sm-block">Duration</div>
                            <div class="col d-none d-sm-block">Range / Area</div>
                            <div class="col-4 d-none d-md-block">Description</div>
                            <div class="col-1 d-print-none"></div>
                        </div>
                    </div>
                    <!-- Spell details -->
                    <div class="my-1 py-2 spell-item" v-for="spell in group[1]" :key="spell.id">
                        <router-link class="text-decoration-none d-block p-3 py-0 spell-link"
                            :to="`/player/${$md.ply.id}/spell/${spell.id}`">
                            <div class="row align-items-center">
                                <div class="col text-primary">
                                    {{ spell.name }}
                                    <span class="text-secondary ps-1" title="This spell is prepared"
                                        v-if="spell.prepared">P</span>
                                    <span class="text-secondary ps-1" title="Can be ritual casted"
                                        v-if="spell.ritual == 'yes'">R</span>
                                </div>
                                <div class="col text-truncate">
                                    {{ spell.ctime }}
                                </div>
                                <div class="col d-none d-sm-block">{{ spell.duration }}</div>
                                <div class="col d-none d-sm-block">{{ spell.range }}</div>
                                <div class="col-4 text-muted d-none d-md-block text-truncate" style="font-size: 15px">
                                    {{ spell.description }}
                                </div>
                                <div class="col-1 d-print-none" @click.stop.prevent>
                                    <div class="dropdown text-end">
                                        <button class="btn spell-row-action-btn text-muted px-2 py-1 rounded-1"
                                            type="button" :id="`dropdownMenuButton-${spell.id}`"
                                            data-bs-toggle="dropdown" aria-expanded="false">
                                            <i class="bi bi-three-dots"></i>
                                        </button>
                                        <ul class="dropdown-menu dropdown-menu-end spell-dropdown-menu shadow rounded-1 py-1"
                                            :aria-labelledby="`dropdownMenuButton-${spell.id}`">
                                            <li>
                                                <button type="button"
                                                    class="dropdown-item d-flex align-items-center gap-2 py-2 px-3"
                                                    data-bs-toggle="modal" data-bs-target="#createSpellModal"
                                                    @click="openEditModal(spell, $event)">
                                                    <i class="bi bi-pencil-square text-body-secondary"></i>
                                                    <span>Edit Spell</span>
                                                </button>
                                            </li>
                                            <li v-if="spell.level.toLowerCase() !== 'cantrip'">
                                                <button type="button"
                                                    class="dropdown-item d-flex align-items-center gap-2 py-2 px-3"
                                                    @click="prepareSpell(spell, $event)">
                                                    <i class="bi"
                                                        :class="spell.prepared ? 'bi-bookmark-dash text-warning' : 'bi-bookmark-check text-primary'"></i>
                                                    <span>{{ spell.prepared ? "Unprepare" : "Prepare" }}</span>
                                                </button>
                                            </li>
                                            <li>
                                                <hr class="dropdown-divider my-1" />
                                            </li>
                                            <li>
                                                <button type="button"
                                                    class="dropdown-item d-flex align-items-center gap-2 py-2 px-3 text-danger"
                                                    @click="deleteSpell(spell, $event)">
                                                    <i class="bi bi-trash3"></i>
                                                    <span>Remove</span>
                                                </button>
                                            </li>
                                        </ul>
                                    </div>
                                </div>
                            </div>
                        </router-link>
                    </div>
                </ul>
            </div>
        </div>
    </div>

    <!-- CREATE / EDIT SPELL MODAL -->
    <div class="modal fade" id="createSpellModal" ref="createSpellModal" tabindex="-1"
        aria-labelledby="createSpellModalLabel" aria-hidden="true">
        <div class="modal-dialog modal-dialog-centered modal-dialog-scrollable spell-modal-dialog">
            <form class="modal-content spell-modal-content rounded-1 shadow-lg" @submit.prevent="submitSpell">
                <div class="modal-header spell-modal-header px-4 py-3">
                    <div class="d-flex align-items-center gap-3">
                        <div class="spell-modal-icon rounded-1 d-flex align-items-center justify-content-center">
                            <i class="bi" :class="isEditing ? 'bi-pencil-square' : 'bi-stars'"></i>
                        </div>
                        <div>
                            <h5 class="modal-title mb-0" id="createSpellModalLabel">
                                {{ isEditing ? "Edit Spell" : "Add a New Spell" }}
                            </h5>
                            <p class="spell-modal-subtitle mb-0">
                                {{ isEditing ? "Update this spell's details in your spellbook." : "Record a new spell in your spellbook." }}
                            </p>
                        </div>
                    </div>
                    <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                </div>

                <!-- Mode Switcher Tabs -->
                <div class="spell-mode-tabs-wrap px-4 py-2">
                    <div class="spell-mode-tabs rounded-1 p-1 d-grid" role="tablist" aria-label="Spell entry mode">
                        <button type="button" role="tab" :aria-selected="modalTab === 'manual'"
                            class="spell-mode-tab rounded-1 d-inline-flex align-items-center justify-content-center gap-2"
                            :class="{ 'is-active': modalTab === 'manual' }" :disabled="isParsingSpell"
                            @click="setModalTab('manual')">
                            <i class="bi bi-ui-checks-grid"></i>
                            <span>Manual</span>
                        </button>
                        <button type="button" role="tab" :aria-selected="modalTab === 'paste'"
                            class="spell-mode-tab rounded-1 d-inline-flex align-items-center justify-content-center gap-2"
                            :class="{ 'is-active': modalTab === 'paste' }" :disabled="isParsingSpell"
                            @click="setModalTab('paste')">
                            <i class="bi bi-magic"></i>
                            <span>Paste &amp; Fill</span>
                        </button>
                    </div>
                </div>

                <!-- MANUAL FORM TAB -->
                <div v-if="modalTab === 'manual'" class="modal-body px-4 py-3">
                    <!-- Auto-Fill Review Banner -->
                    <div v-if="wasAutoFilled" class="spell-autofill-banner rounded-1 p-3 mb-3">
                        <div class="d-flex align-items-start justify-content-between gap-2">
                            <div class="d-flex align-items-center gap-2">
                                <i class="bi bi-check-circle-fill text-primary"></i>
                                <span class="fw-semibold spell-autofill-title">Auto-filled from pasted text</span>
                            </div>
                            <div class="d-flex align-items-center gap-2">
                                <button v-if="previousSpellSnapshot" type="button"
                                    class="btn btn-link spell-banner-action p-0 text-decoration-none"
                                    @click="undoAutoFill">
                                    <i class="bi bi-arrow-counterclockwise me-1"></i>Undo
                                </button>
                                <button type="button" class="btn btn-link spell-banner-dismiss p-0"
                                    aria-label="Dismiss notice" @click="dismissAutoFillBanner">
                                    <i class="bi bi-x-lg"></i>
                                </button>
                            </div>
                        </div>
                        <p class="spell-autofill-note mb-0 mt-1">
                            Review the fields and wording below before saving. Your raw paste is still available in
                            <button type="button" class="btn btn-link spell-inline-link p-0 align-baseline"
                                @click="setModalTab('paste')">Paste &amp; Fill</button>.
                        </p>
                        <ul v-if="parseWarnings.length > 0" class="spell-autofill-warnings mb-0 mt-2 ps-3">
                            <li v-for="(warning, idx) in parseWarnings" :key="idx">{{ warning }}</li>
                        </ul>
                    </div>

                    <!-- Spell Overview -->
                    <div class="mb-3">
                        <label for="spellName" class="form-label spell-field-label mb-1">Spell Name</label>
                        <input id="spellName" ref="spellNameInput" type="text"
                            class="form-control spell-input spell-input-name rounded-1"
                            :class="{ 'spell-input-attention': needsAttention('name') }"
                            v-model="newSpell.name" placeholder="e.g. Fireball" required />
                    </div>

                    <div class="row g-3">
                        <div class="col-6 col-sm-4">
                            <label for="spellLevel" class="form-label spell-field-label mb-1">Level</label>
                            <input id="spellLevel" type="text" class="form-control spell-input rounded-1"
                                :class="{ 'spell-input-attention': needsAttention('level') }"
                                list="levels" v-model="newSpell.level" placeholder="e.g. 3rd" required />
                            <datalist id="levels">
                                <option value="Cantrip" />
                                <option value="1st" />
                                <option value="2nd" />
                                <option value="3rd" />
                                <option value="4th" />
                                <option value="5th" />
                                <option value="6th" />
                                <option value="7th" />
                                <option value="8th" />
                                <option value="9th" />
                            </datalist>
                        </div>
                        <div class="col-6 col-sm-5">
                            <label for="spellSchool" class="form-label spell-field-label mb-1">School</label>
                            <input id="spellSchool" type="text" class="form-control spell-input rounded-1"
                                :class="{ 'spell-input-attention': needsAttention('school') }"
                                list="schools" v-model="newSpell.school" placeholder="e.g. Evocation" required />
                            <datalist id="schools">
                                <option value="Abjuration" />
                                <option value="Conjuration" />
                                <option value="Divination" />
                                <option value="Enchantment" />
                                <option value="Evocation" />
                                <option value="Illusion" />
                                <option value="Necromancy" />
                                <option value="Transmutation" />
                            </datalist>
                        </div>
                        <div class="col-12 col-sm-3">
                            <span class="form-label spell-field-label d-block mb-1">Ritual</span>
                            <label for="spellRitual"
                                class="spell-toggle-box rounded-1 d-flex align-items-center justify-content-between"
                                :class="{ 'is-active': newSpell.ritual === 'yes' }">
                                <span class="spell-toggle-text">{{ newSpell.ritual === 'yes' ? 'Yes' : 'No' }}</span>
                                <span class="form-check form-switch m-0 p-0 d-flex align-items-center">
                                    <input id="spellRitual" class="form-check-input spell-switch m-0"
                                        type="checkbox" role="switch" v-model="newSpell.ritual"
                                        true-value="yes" false-value="no" />
                                </span>
                            </label>
                        </div>
                    </div>

                    <!-- Casting Details -->
                    <div class="spell-form-section pt-3 mt-3">
                        <div class="spell-section-label lato-bold text-uppercase mb-2">Casting Details</div>
                        <div class="row g-3">
                            <div class="col-sm-6">
                                <label for="spellCtime" class="form-label spell-field-label mb-1">Casting Time</label>
                                <input id="spellCtime" type="text" class="form-control spell-input rounded-1"
                                    :class="{ 'spell-input-attention': needsAttention('ctime') }"
                                    list="castingTimes" v-model="newSpell.ctime" placeholder="e.g. 1 Action" required />
                                <datalist id="castingTimes">
                                    <option value="1 Action" />
                                    <option value="1 Bonus Action" />
                                    <option value="1 Reaction" />
                                    <option value="1 Minute" />
                                    <option value="10 Minutes" />
                                    <option value="1 Hour" />
                                </datalist>
                            </div>
                            <div class="col-sm-6">
                                <label for="spellRange" class="form-label spell-field-label mb-1">Range / Area</label>
                                <input id="spellRange" type="text" class="form-control spell-input rounded-1"
                                    :class="{ 'spell-input-attention': needsAttention('range') }"
                                    list="spellRanges" v-model="newSpell.range" placeholder="e.g. Self, 60 feet" required />
                                <datalist id="spellRanges">
                                    <option value="Self" />
                                    <option value="Touch" />
                                    <option value="30 feet" />
                                    <option value="60 feet" />
                                    <option value="90 feet" />
                                    <option value="120 feet" />
                                    <option value="Sight" />
                                </datalist>
                            </div>
                            <div class="col-sm-6">
                                <label for="spellComponents" class="form-label spell-field-label mb-1">Components</label>
                                <input id="spellComponents" type="text" class="form-control spell-input rounded-1"
                                    :class="{ 'spell-input-attention': needsAttention('components') }"
                                    v-model="newSpell.components" placeholder="e.g. V, S, M" required />
                            </div>
                            <div class="col-sm-6">
                                <label for="spellDuration" class="form-label spell-field-label mb-1">Duration</label>
                                <input id="spellDuration" type="text" class="form-control spell-input rounded-1"
                                    :class="{ 'spell-input-attention': needsAttention('duration') }"
                                    list="spellDurations" v-model="newSpell.duration" placeholder="e.g. Instantaneous"
                                    required />
                                <datalist id="spellDurations">
                                    <option value="Instantaneous" />
                                    <option value="1 Round" />
                                    <option value="1 Minute" />
                                    <option value="10 Minutes" />
                                    <option value="1 Hour" />
                                    <option value="8 Hours" />
                                    <option value="24 Hours" />
                                    <option value="Concentration, up to 1 minute" />
                                    <option value="Concentration, up to 10 minutes" />
                                    <option value="Concentration, up to 1 hour" />
                                </datalist>
                            </div>
                        </div>
                    </div>

                    <!-- Description -->
                    <div class="spell-form-section pt-3 mt-3">
                        <label for="spellDescription" class="spell-section-label lato-bold text-uppercase d-block mb-2">
                            Description
                        </label>
                        <textarea id="spellDescription" class="form-control spell-input rounded-1"
                            :class="{ 'spell-input-attention': needsAttention('description') }"
                            v-model="newSpell.description" rows="5"
                            placeholder="Describe the spell's effects, saving throws, and higher-level scaling..."
                            required></textarea>
                    </div>
                </div>

                <!-- PASTE & FILL TAB -->
                <div v-else class="modal-body px-4 py-3">
                    <p class="spell-paste-intro mb-3">
                        Paste spell text copied from a wiki, PDF, or webpage. The fields will be extracted verbatim
                        into the form so you can review and edit before saving.
                        <span v-if="isEditing" class="d-block mt-1 spell-field-hint">
                            Updating an existing spell? Any fields present in your paste will be updated, and you can
                            undo in one click.
                        </span>
                    </p>

                    <div v-if="parseError" class="spell-parse-error rounded-1 p-3 mb-3 d-flex align-items-start gap-2">
                        <i class="bi bi-exclamation-triangle-fill text-danger mt-1"></i>
                        <div>{{ parseError }}</div>
                    </div>

                    <div class="mb-2">
                        <div class="d-flex align-items-baseline justify-content-between mb-1">
                            <label for="rawSpellText" class="form-label spell-field-label mb-0">Raw Spell Text</label>
                            <button v-if="rawSpellText && !isParsingSpell" type="button"
                                class="btn btn-link spell-banner-action p-0 text-decoration-none"
                                @click="rawSpellText = ''; parseError = ''">
                                Clear
                            </button>
                        </div>
                        <textarea id="rawSpellText" ref="rawSpellInput"
                            class="form-control spell-input spell-paste-textarea rounded-1"
                            v-model="rawSpellText" rows="10" maxlength="12000" :disabled="isParsingSpell"
                            placeholder="Paste a spell block here (name, level, school, casting time, range, components, duration, description)..."
                            @keydown.ctrl.enter.prevent="parseRawSpellText"
                            @keydown.meta.enter.prevent="parseRawSpellText"></textarea>
                    </div>

                    <div class="d-flex align-items-center justify-content-between spell-field-hint">
                        <span>Tip: Press <kbd class="spell-kbd">Ctrl</kbd>+<kbd class="spell-kbd">Enter</kbd> to parse</span>
                        <span>{{ rawSpellText.length.toLocaleString() }} / 12,000</span>
                    </div>
                </div>

                <div class="modal-footer spell-modal-footer px-4 py-3 gap-2">
                    <button type="button" class="btn spell-toolbar-btn rounded-1" data-bs-dismiss="modal"
                        :disabled="isParsingSpell">
                        Cancel
                    </button>
                    <button v-if="modalTab === 'manual'" type="submit"
                        class="btn spell-toolbar-btn spell-toolbar-btn-primary d-inline-flex align-items-center gap-2 rounded-1">
                        <i class="bi" :class="isEditing ? 'bi-check2' : 'bi-plus-lg'"></i>
                        <span>{{ isEditing ? "Save Changes" : "Add Spell" }}</span>
                    </button>
                    <button v-else type="button"
                        class="btn spell-toolbar-btn spell-toolbar-btn-primary d-inline-flex align-items-center gap-2 rounded-1"
                        :disabled="!rawSpellText.trim() || isParsingSpell" @click="parseRawSpellText">
                        <span v-if="isParsingSpell" class="spinner-border spinner-border-sm" role="status"
                            aria-hidden="true"></span>
                        <i v-else class="bi bi-magic"></i>
                        <span>{{ isParsingSpell ? "Parsing Spell..." : "Parse & Fill Form" }}</span>
                    </button>
                </div>
            </form>
        </div>
    </div>
    <Footerr class="spell-view" />
    <MobileNavBar />
</template>

<script setup>
import { ref } from "vue";
import MobileNavBar from "../components/MobileNavBar.vue";
import NavBar from "../components/NavBar.vue";
import Footerr from "@/components/Footerr.vue";

let filterPrepared = ref(false);
let filterRitual = ref(false);

let savedFilters = sessionStorage.getItem("spellFilters");
if (savedFilters) {
    savedFilters = JSON.parse(savedFilters);
    filterPrepared.value = savedFilters.prepared;
    filterRitual.value = savedFilters.ritual;
}

function toggleFilter(filter, event) {
    if (event) event.preventDefault();
    switch (filter) {
        case "prepared":
            filterPrepared.value = filterPrepared.value ? false : true;
            break;
        case "ritual":
            filterRitual.value = filterRitual.value ? false : true;
            break;
        default:
            break;
    }

    const filters = {
        prepared: filterPrepared.value,
        ritual: filterRitual.value,
    };

    sessionStorage.setItem("spellFilters", JSON.stringify(filters));
}

function clearFilters(event) {
    if (event) event.preventDefault();
    filterPrepared.value = false;
    filterRitual.value = false;
    sessionStorage.setItem(
        "spellFilters",
        JSON.stringify({ prepared: false, ritual: false })
    );
}

function getSpellsByLevel(spells) {
    let arr = new Map();

    spells.forEach((element) => {
        const lvl = element.level.toLowerCase();

        let include = true;

        // Ritual and Prepared Filters
        if (filterPrepared.value && filterRitual.value) {
            // OR logic
            include = element.prepared === true || element.ritual === "yes";

            if (element.level.toLowerCase() == "cantrip") {
                include = true;
            }
        } else if (filterPrepared.value) {
            include = element.prepared === true;

            if (element.level.toLowerCase() == "cantrip") {
                include = true;
            }
        } else if (filterRitual.value) {
            include = element.ritual === "yes";
        }

        if (include) {
            if (arr.has(lvl)) {
                arr.get(lvl).push(element);
            } else {
                arr.set(lvl, [element]);
            }
        }
    });

    return arr;
}
</script>

<script>
import { Modal } from "bootstrap";
import { useAPIStore } from "@/stores/apiStore";

export default {
    data() {
        return {
            isEditing: false,
            oldSpellName: null,
            modalTab: "manual",
            rawSpellText: "",
            isParsingSpell: false,
            parseError: "",
            parseWarnings: [],
            wasAutoFilled: false,
            previousSpellSnapshot: null,
            newSpell: {
                name: "",
                level: "",
                school: "",
                components: "",
                ctime: "",
                ritual: "no",
                concentration: "no",
                description: "",
                duration: "",
                range: "",
                roll: "",
                url: "",
            },
        };
    },
    created() {
        const player = this.$md.Load.getCharacter(this.$route.params.id);
        if (player) {
            this.$md.Load.restoreFromObj(player);
        }
    },
    mounted() {
        document.title = `Spells - ${this.$md.ply.name}`;
        this.$refs.createSpellModal?.addEventListener("shown.bs.modal", this.focusActiveInput);
    },
    beforeUnmount() {
        this.$refs.createSpellModal?.removeEventListener("shown.bs.modal", this.focusActiveInput);
    },
    methods: {
        focusActiveInput() {
            if (this.modalTab === "paste") {
                this.$refs.rawSpellInput?.focus();
            } else {
                this.$refs.spellNameInput?.focus();
            }
        },
        resetImportState() {
            this.modalTab = "manual";
            this.rawSpellText = "";
            this.isParsingSpell = false;
            this.parseError = "";
            this.parseWarnings = [];
            this.wasAutoFilled = false;
            this.previousSpellSnapshot = null;
        },
        setModalTab(tab) {
            if (this.isParsingSpell) return;
            this.modalTab = tab;
            this.$nextTick(() => {
                this.focusActiveInput();
            });
        },
        needsAttention(field) {
            return this.wasAutoFilled && !String(this.newSpell[field] || "").trim();
        },
        dismissAutoFillBanner() {
            this.wasAutoFilled = false;
            this.parseWarnings = [];
        },
        undoAutoFill() {
            if (this.previousSpellSnapshot) {
                this.newSpell = { ...this.previousSpellSnapshot };
            }
            this.previousSpellSnapshot = null;
            this.wasAutoFilled = false;
            this.parseWarnings = [];
        },
        async parseRawSpellText() {
            const text = this.rawSpellText.trim();
            if (!text || this.isParsingSpell) return;

            this.isParsingSpell = true;
            this.parseError = "";

            try {
                const apiStore = useAPIStore();
                const result = await apiStore.parseSpell(text);

                if (!result.parsed || !result.spell) {
                    this.parseError =
                        (result.warnings && result.warnings[0]) ||
                        "Couldn't recognize spell details in the pasted text. Try pasting the full spell description.";
                    return;
                }

                const extracted = result.spell;
                this.previousSpellSnapshot = { ...this.newSpell };

                const applyField = (field) => {
                    const value = (extracted[field] || "").trim();
                    if (value) return value;
                    return this.isEditing ? this.newSpell[field] : "";
                };

                const hasMetadataInPaste = Boolean(
                    extracted.level || extracted.school || extracted.ctime || extracted.ritual === "yes"
                );

                this.newSpell = {
                    ...this.newSpell,
                    name: applyField("name"),
                    level: applyField("level"),
                    school: applyField("school"),
                    ritual: hasMetadataInPaste
                        ? extracted.ritual === "yes"
                            ? "yes"
                            : "no"
                        : this.newSpell.ritual,
                    ctime: applyField("ctime"),
                    range: applyField("range"),
                    components: applyField("components"),
                    duration: applyField("duration"),
                    description: applyField("description"),
                };

                this.parseWarnings = Array.isArray(result.warnings) ? result.warnings : [];
                this.wasAutoFilled = true;
                this.modalTab = "manual";
            } catch (err) {
                console.error("Failed to parse spell:", err);
                this.parseError =
                    err.message || "Something went wrong while parsing the spell text. Please try again.";
            } finally {
                this.isParsingSpell = false;
            }
        },
        openCreateModal() {
            this.isEditing = false;
            this.oldSpellName = null;
            this.resetImportState();
            this.newSpell = {
                name: "",
                level: "",
                school: "",
                components: "",
                ctime: "",
                ritual: "no",
                concentration: "no",
                description: "",
                duration: "",
                range: "",
                roll: "",
                url: "",
            };
        },
        openEditModal(spell, event) {
            if (event) event.preventDefault();
            this.isEditing = true;
            this.oldSpellName = spell.name;
            this.resetImportState();
            // Clone the spell data so we don't mutate state directly before submitting
            this.newSpell = {
                ...spell,
                ritual: spell.ritual === "yes" ? "yes" : "no",
            };
        },
        deleteSpell(spell, event) {
            event.preventDefault();
            this.$md.ply.magic.spells.delete(spell.name);
            this.$md.savePlayer();
        },
        prepareSpell(spell, event) {
            event.preventDefault();
            spell.prepared = spell.prepared ? false : true;
            this.$md.savePlayer();
        },
        submitSpell() {
            // Trim values to avoid whitespace-only input.
            const name = this.newSpell.name.trim();
            const level = this.newSpell.level.trim();
            const school = this.newSpell.school.trim();
            const description = this.newSpell.description.trim();

            if (!name) {
                alert("Spell name is required.");
                return;
            }
            if (!level) {
                alert("Spell level is required.");
                return;
            }
            if (!school) {
                alert("Spell school is required.");
                return;
            }
            if (!description) {
                alert("Spell description is required.");
                return;
            }

            // Attempt to add or edit the spell.
            try {
                const wasEditing = this.isEditing;
                const spellToSave = {
                    ...this.newSpell,
                    name,
                    level,
                    school,
                    description,
                    components: this.newSpell.components.trim(),
                    ctime: this.newSpell.ctime.trim(),
                    duration: this.newSpell.duration.trim(),
                    range: this.newSpell.range.trim(),
                };

                // If editing, remove the old version of the spell first
                // (This is necessary because the spell map is keyed by spell.name)
                if (wasEditing && this.oldSpellName) {
                    this.$md.ply.magic.spells.delete(this.oldSpellName);
                }

                this.$md.ply.magic.addJSON(spellToSave);

                const new_spell = this.$md.ply.magic.spells.get(spellToSave.name);

                this.$md.savePlayer(); // save changes

                // Clean up modal state
                this.openCreateModal();

                // Close modal cleanly before optionally navigating to the new spell
                const modalEl = this.$refs.createSpellModal;
                const modalInstance = modalEl ? Modal.getOrCreateInstance(modalEl) : null;
                const navigateToSpell = () => {
                    if (!wasEditing && new_spell) {
                        this.$router.push({ path: `/player/${this.$md.ply.id}/spell/${new_spell.id}` });
                    }
                };

                if (modalEl && modalEl.classList.contains("show") && modalInstance) {
                    modalEl.addEventListener("hidden.bs.modal", navigateToSpell, { once: true });
                    modalInstance.hide();
                } else {
                    navigateToSpell();
                }
            } catch (err) {
                console.error("Error saving spell:", err);
                alert(
                    "There was an error saving the spell. Please check the input and try again."
                );
            }
        },
    },
};
</script>

<style lang="scss" scoped>
.banner {
    background: linear-gradient(to bottom, #00000000, var(--bs-body-bg));
    height: 19vh;
}

.banner-img {
    background: url("../assets/img/bg/1.jpg") top center;
    background-size: cover;
}

.spell-heading {
    letter-spacing: 0.5rem;
    text-transform: uppercase;
}

.capitalise {
    text-transform: capitalize;
}

/* Toolbar Under Spells */
.spell-toolbar-btn {
    background: var(--bs-secondary-bg);
    border: 1px solid rgba(255, 255, 255, 0.12);
    color: var(--bs-body-color);
    font-size: 0.9rem;
    padding: 0.4rem 0.9rem;
    transition: all 0.15s ease;

    &:hover:not(:disabled) {
        border-color: rgba(255, 255, 255, 0.28);
        background: rgba(255, 255, 255, 0.06);
        color: var(--bs-white);
    }

    &:disabled {
        opacity: 0.45;
        cursor: not-allowed;
    }

.has-active-filter .spell-toolbar-btn {
    border-color: var(--bs-primary);
}
}

.spell-toolbar-btn-primary {
    border-color: var(--bs-primary);
    color: var(--bs-primary);

    &:hover:not(:disabled) {
        background: var(--bs-primary);
        color: #090c11;
    }
}

.filter-chip {
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.12);
    color: var(--bs-body-secondary);
    font-size: 0.8rem;
    padding: 0.25rem 0.6rem;
    cursor: pointer;
    user-select: none;
    transition: all 0.15s ease;

    &:hover {
        border-color: var(--bs-primary);
        color: var(--bs-white);
    }
}

/* Neat Dropdown Menus */
.spell-dropdown-menu {
    z-index: 1050;
    min-width: 210px;
    background: var(--bs-body-bg);
    border: 1px solid rgba(255, 255, 255, 0.14);

    .dropdown-item {
        font-size: 0.92rem;
        cursor: pointer;
        transition: background-color 0.12s ease;

        &:hover,
        &:focus {
            background: rgba(255, 255, 255, 0.06);
        }

        &:active {
            background: rgba(255, 255, 255, 0.1);
            color: inherit;
        }
    }
}

.spell-row-action-btn {
    border: 1px solid transparent;
    transition: all 0.15s ease;

    &:hover,
    &[aria-expanded="true"] {
        color: var(--bs-white) !important;
        background: rgba(255, 255, 255, 0.06);
        border-color: rgba(255, 255, 255, 0.12);
    }
}

/* Create / Edit Spell Modal */
.spell-modal-dialog {
    max-width: 600px;
}

.spell-modal-content {
    background: var(--bs-body-bg);
    border: 1px solid rgba(255, 255, 255, 0.14);
}

.spell-modal-header {
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.spell-modal-footer {
    border-top: 1px solid rgba(255, 255, 255, 0.08);
}

.spell-modal-icon {
    width: 38px;
    height: 38px;
    flex-shrink: 0;
    background: rgba(var(--bs-primary-rgb), 0.12);
    border: 1px solid rgba(var(--bs-primary-rgb), 0.3);
    color: var(--bs-primary);
    font-size: 1.05rem;
}

.spell-modal-subtitle {
    font-size: 0.85rem;
    color: var(--bs-body-secondary);
}

/* Mode Switcher Tabs */
.spell-mode-tabs-wrap {
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    background: rgba(255, 255, 255, 0.015);
}

.spell-mode-tabs {
    grid-template-columns: 1fr 1fr;
    gap: 0.35rem;
    background: var(--bs-secondary-bg);
    border: 1px solid rgba(255, 255, 255, 0.1);
}

.spell-mode-tab {
    border: 1px solid transparent;
    background: transparent;
    color: var(--bs-body-secondary);
    font-size: 0.88rem;
    padding: 0.42rem 0.75rem;
    transition: all 0.15s ease;

    &:hover:not(:disabled):not(.is-active) {
        color: var(--bs-body-color);
        background: rgba(255, 255, 255, 0.04);
    }

    &.is-active {
        background: rgba(var(--bs-primary-rgb), 0.14);
        border-color: rgba(var(--bs-primary-rgb), 0.38);
        color: var(--bs-primary);
    }

    &:disabled {
        opacity: 0.55;
        cursor: not-allowed;
    }
}

/* Auto-Fill Review & Paste States */
.spell-autofill-banner {
    background: rgba(var(--bs-primary-rgb), 0.08);
    border: 1px solid rgba(var(--bs-primary-rgb), 0.3);
    font-size: 0.88rem;
}

.spell-autofill-title {
    color: var(--bs-body-color);
}

.spell-autofill-note {
    font-size: 0.82rem;
    color: var(--bs-body-secondary);
}

.spell-autofill-warnings {
    font-size: 0.82rem;
    color: var(--bs-warning);
}

.spell-banner-action {
    font-size: 0.82rem;
    color: var(--bs-primary);

    &:hover {
        color: var(--bs-white);
    }
}

.spell-banner-dismiss {
    font-size: 0.8rem;
    color: var(--bs-body-secondary);

    &:hover {
        color: var(--bs-white);
    }
}

.spell-inline-link {
    font-size: inherit;
    color: var(--bs-primary);
    text-decoration: underline;
}

.spell-paste-intro {
    font-size: 0.9rem;
    color: var(--bs-body-secondary);
}

.spell-paste-textarea {
    font-size: 0.9rem;
    line-height: 1.5;
    resize: vertical;
}

.spell-parse-error {
    background: rgba(220, 53, 69, 0.12);
    border: 1px solid rgba(220, 53, 69, 0.35);
    color: var(--bs-danger-text-emphasis);
    font-size: 0.86rem;
}

.spell-kbd {
    font-family: "Lato", sans-serif;
    font-size: 0.72rem;
    padding: 0.1rem 0.35rem;
    background: var(--bs-secondary-bg);
    border: 1px solid rgba(255, 255, 255, 0.16);
    border-radius: 3px;
    color: var(--bs-body-color);
}

.spell-section-label {
    font-size: 0.72rem;
    letter-spacing: 0.08em;
    color: var(--bs-body-secondary);
}

.spell-field-label {
    font-size: 0.85rem;
    color: var(--bs-body-secondary);
}

.spell-field-hint {
    font-size: 0.78rem;
    color: var(--bs-secondary-color);
}

.spell-form-section {
    border-top: 1px solid rgba(255, 255, 255, 0.08);
}

.spell-input {
    background: var(--bs-secondary-bg);
    border: 1px solid rgba(255, 255, 255, 0.12);
    color: var(--bs-body-color);
    font-size: 0.94rem;
    padding: 0.45rem 0.7rem;
    transition: border-color 0.15s ease, box-shadow 0.15s ease;

    &::placeholder {
        color: var(--bs-secondary-color);
        opacity: 0.7;
    }

    &:focus {
        background: var(--bs-secondary-bg);
        border-color: var(--bs-primary);
        box-shadow: 0 0 0 0.2rem rgba(var(--bs-primary-rgb), 0.18);
        color: var(--bs-body-color);
    }

    &:disabled {
        opacity: 0.65;
    }
}

.spell-input-attention {
    border-color: rgba(255, 193, 7, 0.55);
}

.spell-input-name {
    font-size: 1.05rem;
    padding: 0.5rem 0.75rem;
}

.spell-toggle-box {
    background: var(--bs-secondary-bg);
    border: 1px solid rgba(255, 255, 255, 0.12);
    padding: 0.45rem 0.7rem;
    min-height: calc(1.5em + 0.9rem + 2px);
    cursor: pointer;
    user-select: none;
    transition: border-color 0.15s ease, background-color 0.15s ease;

    &:hover {
        border-color: rgba(255, 255, 255, 0.25);
    }

    &.is-active {
        border-color: rgba(var(--bs-primary-rgb), 0.6);
        background: rgba(var(--bs-primary-rgb), 0.08);

        .spell-toggle-text {
            color: var(--bs-primary);
        }
    }
}

.spell-toggle-text {
    font-size: 0.94rem;
    color: var(--bs-body-secondary);
}

.spell-switch {
    cursor: pointer;
    float: none;

    &:checked {
        background-color: var(--bs-primary);
        border-color: var(--bs-primary);
    }

    &:focus {
        box-shadow: 0 0 0 0.2rem rgba(var(--bs-primary-rgb), 0.18);
    }
}

.spell-item:hover {
    box-shadow: 0px 0px 5px var(--bs-primary) !important;
    transition: 0.5s;
}

.spell-link {
    color: var(--bs-white);
}
</style>
