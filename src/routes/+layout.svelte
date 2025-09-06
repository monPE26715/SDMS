<script lang="ts">
  import '../app.css';
  import { onMount } from 'svelte';
  import { t, lang, setLanguage } from '../i18n';
  let { children } = $props();

  const links: Record<string, string> = {
    'nav.home': '/',
    'nav.scoreboard': '/scoreboard',
    'nav.sport_event': '/sport-event',
    'nav.reservation': '/reservation'
  };

  import { GoogleLogin } from '$lib/hopes-and-dreams';
  import { client } from '$lib/appwrite.client';

  let currentUser: unknown = null;

  function toggleTheme() {
    const html = document.querySelector('html');
    const next = html?.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    html?.setAttribute('data-theme', next || 'light');
  }

  // Initial sync on mount (client-only)
  onMount(() => {
    if (typeof document !== 'undefined') {
      const html = document.documentElement;
      html.setAttribute('lang', $lang);
      // Optional: swap font per language (EN: Bai Jamjuree, TH: Prompt)
      html.style.setProperty(
        '--font-main',
        $lang === 'th' ? '"Prompt", sans-serif' : '"Bai Jamjuree", system-ui, sans-serif'
      );
    }
  });

  // Reactive sync in runes mode
  $effect(() => {
    if (typeof document !== 'undefined') {
      const html = document.documentElement;
      html.setAttribute('lang', $lang);
      // keep font variable in sync too
      html.style.setProperty(
        '--font-main',
        $lang === 'th' ? '"Prompt", sans-serif' : '"Bai Jamjuree", system-ui, sans-serif'
      );
    }
  });
</script>

<div class="drawer bg-base-100 min-h-screen">
  <input id="drawerer" type="checkbox" class="drawer-toggle" />
  <div class="drawer-content flex flex-col">
    <div
      class="navbar bg-base-300/90 sticky top-8 z-100 mx-5 my-4 w-[9vh] max-w-[1280px] rounded-full
            px-4 shadow-2xl backdrop-blur-xl lg:mx-auto lg:w-[calc(90%-2rem)]"
    >
      <div class="navbar-start">
        <div class="flex-none lg:hidden">
          <label
            for="drawerer"
            aria-label="open sidebar"
            class="btn btn-square btn-ghost lg:hidden"
          >
            <img src="/menu.png" alt="menu" class="h-6 w-6" />
          </label>
        </div>

        <a href="/" class="m-2 flex flex-row items-center text-xl">
          <img class="h-10 opacity-0 lg:opacity-100" alt="cru" src="/cru-new.png" />
          <div class="divider divider-horizontal mx-1 my-2"></div>
          <p
            class="gradient-logo text-primary font-sans text-[clamp(0.05rem,5cqw,2rem)] font-extrabold opacity-0 lg:opacity-100"
          >
            CRU
          </p>
        </a>
      </div>

      <div class="navbar-end gap-2">
        <div class="hidden flex-row items-center justify-evenly gap-9 lg:flex">
          {#each Object.entries(links) as [key, url]}
            <a
              href={url}
              class="text-base-content/70 after:bg-primary hover:text-base-content
                relative inline-block rounded-4xl font-sans
                text-[clamp(0.005rem,2cqw,1rem)] font-medium after:absolute after:-bottom-1 after:left-0
                after:h-[2px] after:w-0 after:transition-all
                after:duration-300 hover:after:w-full"
            >
              {$t(key)}
            </a>
          {/each}

          {#if currentUser}
            <p>yay</p>
          {:else}
            <!-- svelte-ignore a11y_click_events_have_key_events -->
            <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
            <img
              src="/profile.png"
              alt="profile"
              class="h-[5vh] w-[5vh] cursor-pointer object-cover"
              onclick={async () => {
                const x = await GoogleLogin()
                console.log(x)
              }}
            />
          {/if}
        </div>
      </div>
    </div>

    {@render children()}

    <div class="fixed right-4 bottom-4 z-50 flex items-center gap-2">
      <button
        class="btn btn-circle btn-secondary shadow-lg"
        aria-label="Language Toggle Button"
        onclick={() => setLanguage($lang === 'en' ? 'th' : 'en')}
      >
        <span class="font-bold text-xs">{$lang === 'en' ? 'EN' : 'ไทย'}</span>
      </button>

      <button
        class="btn btn-circle btn-primary shadow-lg"
        aria-label="Theme Toggle Button"
        onclick={toggleTheme}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          class="h-5 w-5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
          />
        </svg>
      </button>
    </div>
  </div>

  <div class="drawer-side z-20">
    <label for="drawerer" aria-label="close sidebar" class="drawer-overlay"></label>
    <ul class="menu bg-base-200 min-h-full w-3/5 p-4">
      {#each Object.entries(links) as [key, url]}
        <li><a href={url} class="text-base-content">{$t(key)}</a></li>
      {/each}
    </ul>
    <ul class="menu bg-base-200 min-h-full w-3/5 p-4">
      {#each Object.entries(links) as [key, url]}
        <li><a href={url}>{$t(key)}</a></li>
      {/each}
    </ul>
  </div>
</div>
