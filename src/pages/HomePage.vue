<template>
  <q-layout view="hHh lpR fff" class="q-px-lg">
    <q-header :bordered="windowTop != 0.0" class="bg-white text-primary center-column">
      <q-toolbar class="q-pa-none">
        <q-toolbar-title class="text-weight-medium">
          <router-link v-if="$route.path != '/'" to="/" class="text-primary">Chloe Benter</router-link>
          <div v-if="$route.path == '/'">Chloe Benter</div>
        </q-toolbar-title>
        <q-item>
          <q-item-section class="text-caption text-weight-light">
            <q-item-label>
              <a href="mailto:chloebenter1@gmail.com" class="text-primary">chloebenter1@gmail.com</a></q-item-label
            >
            <q-item-label>
              <a href="https://www.linkedin.com/in/cbenter/" class="text-primary" target="_blank"
                >LinkedIn</a
              >
              /
              <a href="https://github.com/chloebenter" class="text-primary" target="_blank">Github</a></q-item-label
            >
          </q-item-section>
        </q-item>
      </q-toolbar>
    </q-header>

    <q-page-container class="row no-wrap q-mx-lg text-primary text-body1 text-weight-light center-column">
      <transition enter-active-class="animated fadeIn" leave-active-class="animated fadeOut" appear :duration="300">
        <RouterView />
      </transition>
    </q-page-container>

    <div style="height: 30px" />

    <q-footer class="center-column">
      <q-card square flat bordered>
        <q-card-section>
          <q-card-section>
            <q-card-actions class="q-px-none row justify-center q-gutter-y-sm">
              <q-btn
                v-for="link in links"
                :key="link.title"
                class="row"
                :class="$q.platform.is.mobile ? 'full-width' : ''"
                square
                outline
                color="primary"
                :label="link.title"
                :href="link.href"
                target="_blank"
              />
            </q-card-actions>
          </q-card-section>
        </q-card-section>
      </q-card>
    </q-footer>
  </q-layout>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';

const windowTop = ref<Number | undefined>(0.0);
const links = [
  {
    title: 'Email',
    href: 'mailto:chloebenter1@gmail.com',
  },
  {
    title: 'LinkedIn',
    href: 'https://www.linkedin.com/in/cbenter/',
  },
  {
    title: 'Github',
    href: 'https://github.com/chloebenter',
  },
  {
    title: 'resume',
    href: 'Resume_2026.pdf',
  },
];

onMounted(() => {
  window.addEventListener('scroll', onScroll);
});

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll);
});

function onScroll() {
  windowTop.value = window.top?.scrollY;
}
</script>

<style>
.center-column {
  max-width: 800px;
  margin-left: auto;
  left: 24px;
  margin-right: auto;
  right: 24px;
}
</style>
