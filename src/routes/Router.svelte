<script lang="ts">
    import { onMount } from "svelte";
    import Home from "$lib/gui/pages/Home.svelte";
    import { appState } from "$lib/state.svelte";
    import { Page } from "$lib/page";

    onMount(() => {
        const urlParams = new URLSearchParams(location.search);
        const rawUrlPage = urlParams.get("page") ?? "";
        const parseResult = Page.safeParse(rawUrlPage);
        if (parseResult.success) {
            appState.activePage = parseResult.data;
        }
    });
</script>

{#if appState.activePage == "home"}
    <Home />
{/if}
