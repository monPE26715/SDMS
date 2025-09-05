<script lang="ts">
  type User = { id: string; name: string; avatar: string };
  type Message = { id: string; conversationId: string; senderId: string; text: string; time: string };
  type Conversation = { id: string; name: string; isGroup: boolean; memberIds: string[]; lastMessageAt: string; unread: number };

  function avatar(seed: number) {
    const n = (seed % 70) + 1;
    return `https://i.pravatar.cc/128?img=${n}`;
  }

  const me: User = { id: 'me', name: 'You', avatar: avatar(0) };

  let users: User[] = [
    me,
    { id: 'u1', name: 'Alice', avatar: avatar(1) },
    { id: 'u2', name: 'Bob', avatar: avatar(2) },
    { id: 'u3', name: 'Charlie', avatar: avatar(3) },
    { id: 'u4', name: 'Diana', avatar: avatar(4) },
    { id: 'u5', name: 'Eve', avatar: avatar(5) }
  ];

  let conversations: Conversation[] = [
    { id: 'c1', name: 'Alice', isGroup: false, memberIds: ['me', 'u1'], lastMessageAt: new Date().toISOString(), unread: 0 },
    { id: 'c2', name: 'Weekend Ballers', isGroup: true, memberIds: ['me', 'u2', 'u3', 'u4'], lastMessageAt: new Date().toISOString(), unread: 2 },
    { id: 'c3', name: 'Bob', isGroup: false, memberIds: ['me', 'u2'], lastMessageAt: new Date().toISOString(), unread: 0 }
  ];

  let messages: Message[] = [
    { id: 'm1', conversationId: 'c1', senderId: 'u1', text: 'Hey!', time: new Date(Date.now() - 3600e3).toISOString() },
    { id: 'm2', conversationId: 'c1', senderId: 'me', text: 'Hi Alice 👋', time: new Date(Date.now() - 3500e3).toISOString() },
    { id: 'm3', conversationId: 'c2', senderId: 'u2', text: 'Game at 5?', time: new Date(Date.now() - 7200e3).toISOString() },
    { id: 'm4', conversationId: 'c2', senderId: 'u3', text: 'I’m in.', time: new Date(Date.now() - 7100e3).toISOString() },
    { id: 'm5', conversationId: 'c2', senderId: 'me', text: 'See you there!', time: new Date(Date.now() - 7000e3).toISOString() },
    { id: 'm6', conversationId: 'c3', senderId: 'u2', text: 'Lunch tomorrow?', time: new Date(Date.now() - 4000e3).toISOString() }
  ];

  let drawerOpen = false;
  let search = '';
  let selectedTab: 'chats' | 'groups' | 'people' = 'chats';
  let selectedConversationId: string = conversations[0].id;

  let composer = '';
  let createGroupOpen = false;
  let addMembersOpen = false;

  let groupName = '';
  let groupMemberPick: string[] = [];
  let addMemberPick: string[] = [];

  function formatTime(iso: string) {
    const d = new Date(iso);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  function selectConversation(id: string) {
    selectedConversationId = id;
    const c = conversations.find(x => x.id === id);
    if (c) c.unread = 0;
    if (typeof window !== 'undefined' && window.innerWidth < 1024) drawerOpen = false;
  }

  function genId() {
    if (typeof globalThis !== 'undefined' && (globalThis as any).crypto && 'randomUUID' in (globalThis as any).crypto) {
      return (globalThis as any).crypto.randomUUID();
    }
    return 'id-' + Math.random().toString(36).slice(2) + Date.now().toString(36);
  }

  function sendMessage() {
    const text = composer.trim();
    if (!text) return;
    const id = genId();
    const next: Message = {
      id,
      conversationId: selectedConversationId,
      senderId: me.id,
      text,
      time: new Date().toISOString()
    };
    messages = [...messages, next];
    const c = conversations.find(x => x.id === selectedConversationId);
    if (c) c.lastMessageAt = new Date().toISOString();
    composer = '';
  }

  function lastMessageOf(convId: string) {
    const xs = messages.filter(m => m.conversationId === convId).sort((a, b) => +new Date(a.time) - +new Date(b.time));
    return xs[xs.length - 1];
  }

  function visibleConversations(kind: 'chats' | 'groups') {
    return conversations
      .filter(c => (kind === 'groups' ? c.isGroup : !c.isGroup))
      .filter(c => c.name.toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => +new Date(b.lastMessageAt) - +new Date(a.lastMessageAt));
  }

  function visiblePeople() {
    return users.filter(u => u.id !== me.id && u.name.toLowerCase().includes(search.toLowerCase()));
  }

  function startDM(userId: string) {
    let conv = conversations.find(c => !c.isGroup && c.memberIds.includes(userId) && c.memberIds.includes(me.id));
    if (!conv) {
      conv = {
        id: genId(),
        name: users.find(u => u.id === userId)?.name ?? 'Chat',
        isGroup: false,
        memberIds: [me.id, userId],
        lastMessageAt: new Date().toISOString(),
        unread: 0
      };
      conversations = [conv, ...conversations];
    }
    selectConversation(conv.id);
  }

  function openCreateGroup() {
    groupName = '';
    groupMemberPick = [];
    createGroupOpen = true;
  }

  function createGroup() {
    const members = Array.from(new Set([me.id, ...groupMemberPick]));
    if (!groupName.trim() || members.length < 2) return;
    const conv: Conversation = {
      id: genId(),
      name: groupName.trim(),
      isGroup: true,
      memberIds: members,
      lastMessageAt: new Date().toISOString(),
      unread: 0
    };
    conversations = [conv, ...conversations];
    createGroupOpen = false;
    selectConversation(conv.id);
  }

  function openAddMembers() {
    addMemberPick = [];
    addMembersOpen = true;
  }

  function addMembersToCurrent() {
    const conv = conversations.find(c => c.id === selectedConversationId && c.isGroup);
    if (!conv) return;
    conv.memberIds = Array.from(new Set([...conv.memberIds, ...addMemberPick]));
    addMembersOpen = false;
  }

  function currentConversation(): Conversation {
    return conversations.find(c => c.id === selectedConversationId)!;
  }

  function memberUsers(conv: Conversation) {
    return conv.memberIds.map(id => users.find(u => u.id === id)!).filter(Boolean);
  }

  function candidatesForGroup() {
    const conv = currentConversation();
    return users.filter(u => u.id !== me.id && !conv.memberIds.includes(u.id));
  }
</script>

<div class="drawer lg:drawer-open bg-base-100 h-screen overflow-hidden">
  <input id="chat-drawer" type="checkbox" class="drawer-toggle" bind:checked={drawerOpen} />
  <div class="drawer-content flex flex-col h-full overflow-hidden">
    <div class="navbar bg-base-200 border-b border-base-300">
      <div class="flex-none lg:hidden">
        <label for="chat-drawer" class="btn btn-ghost btn-square" onclick={() => (drawerOpen = true)}>
          <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </label>
      </div>
      <div class="flex-1">
        <div class="flex items-center gap-2">
          <div class="avatar">
            <div class="w-8 rounded-full">
              {#if currentConversation().isGroup}
                <img src={users.find(u=>u.id===currentConversation().memberIds.find(id=>id!==me.id))?.avatar} alt="avatar" />
              {:else}
                <img src={users.find(u=>currentConversation().memberIds.includes(u.id) && u.id!==me.id)?.avatar} alt="avatar" />
              {/if}
            </div>
          </div>
          <div>
            <div class="font-semibold">{currentConversation().name}</div>
            <div class="text-xs text-base-content/60">{currentConversation().isGroup ? memberUsers(currentConversation()).length + ' members' : 'Direct message'}</div>
          </div>
        </div>
      </div>
      <div class="flex-none gap-2">
        {#if currentConversation().isGroup}
          <button class="btn btn-ghost btn-sm" onclick={openAddMembers}>
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 24 24" fill="currentColor"><path d="M15 14c1.657 0 3 1.343 3 3v1h-6v-1c0-1.657 1.343-3 3-3Zm-7 0c1.657 0 3 1.343 3 3v1H5v-1c0-1.657 1.343-3 3-3Zm7-9a3 3 0 110 6 3 3 0 010-6Zm-7 0a3 3 0 110 6 3 3 0 010-6Z"/></svg>
            Add
          </button>
        {/if}
        <button class="btn btn-primary btn-sm">Call</button>
      </div>
    </div>

    <div class="flex-1 overflow-hidden">
      <div class="h-full flex flex-col">
        <div class="flex-1 px-4 py-3 overflow-hidden">
          <div class="max-w-3xl mx-auto h-full overflow-hidden">
            <div class="h-full flex flex-col justify-start overflow-hidden">
              <div class="space-y-2 overflow-hidden">
                {#each messages
                  .filter(m => m.conversationId === selectedConversationId)
                  .sort((a,b)=>+new Date(b.time)-+new Date(a.time)) as m (m.id)}
                  <div class="chat {m.senderId === me.id ? 'chat-end' : 'chat-start'}">
                    <div class="chat-image avatar">
                      <div class="w-8 rounded-full">
                        <img src={users.find(u=>u.id===m.senderId)?.avatar} alt="avatar" />
                      </div>
                    </div>
                    <div class="chat-header">
                      {#if currentConversation().isGroup && m.senderId !== me.id}
                        <span class="text-xs mr-2 opacity-70">{users.find(u=>u.id===m.senderId)?.name}</span>
                      {/if}
                      <time class="text-xs opacity-50">{formatTime(m.time)}</time>
                    </div>
                    <div class="chat-bubble {m.senderId === me.id ? 'chat-bubble-primary' : 'bg-base-200'}">{m.text}</div>
                  </div>
                {/each}
              </div>
            </div>
          </div>
        </div>

        <div class="border-t border-base-300 bg-base-200">
          <div class="max-w-3xl mx-auto px-3 py-3 flex items-end gap-2">
            <button class="btn btn-ghost btn-square">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" viewBox="0 0 24 24" fill="currentColor"><path d="M20 12a8 8 0 11-16 0 8 8 0 0116 0Zm-8-5a1 1 0 011 1v3h3a1 1 0 010 2h-3v3a1 1 0 01-2 0v-3H8a1 1 0 010-2h3V8a1 1 0 011-1Z"/></svg>
            </button>
            <textarea
              class="textarea textarea-bordered w-full resize-none"
              rows="1"
              bind:value={composer}
              onkeydown={(e: KeyboardEvent) => {
                if ((e as KeyboardEvent).key === 'Enter' && !(e as KeyboardEvent).shiftKey) {
                  e.preventDefault();
                  sendMessage();
                }
              }}
              placeholder="Message"
            />
            <button class="btn btn-primary" onclick={sendMessage}>Send</button>
          </div>
        </div>
      </div>
    </div>
  </div>

  <div class="drawer-side">
    <label for="chat-drawer" class="drawer-overlay"></label>
    <aside class="w-80 bg-base-200 border-r border-base-300 h-full flex flex-col overflow-hidden">
      <div class="p-3 border-b border-base-300">
        <div class="flex gap-2">
          <input type="text" class="input input-bordered w-full" placeholder="Search" bind:value={search} />
          <button class="btn btn-primary" onclick={openCreateGroup}>New</button>
        </div>
        <div class="tabs tabs-boxed mt-3">
          <a class="tab {selectedTab==='chats'?'tab-active':''}" onclick={() => (selectedTab='chats')}>Chats</a>
          <a class="tab {selectedTab==='groups'?'tab-active':''}" onclick={() => (selectedTab='groups')}>Groups</a>
          <a class="tab {selectedTab==='people'?'tab-active':''}" onclick={() => (selectedTab='people')}>People</a>
        </div>
      </div>

      <div class="flex-1 overflow-hidden">
        {#if selectedTab === 'chats'}
          <ul class="menu p-2 overflow-hidden">
            {#each visibleConversations('chats') as conv}
              <li>
                <a class="justify-between {selectedConversationId===conv.id?'active':''}" onclick={() => selectConversation(conv.id)}>
                  <div class="flex items-center gap-3">
                    <div class="avatar">
                      <div class="w-8 rounded-full">
                        {#if conv.isGroup}
                          <img src={users.find(u=>u.id===conv.memberIds.find(id=>id!==me.id))?.avatar} alt="avatar" />
                        {:else}
                          <img src={users.find(u=>conv.memberIds.includes(u.id) && u.id!==me.id)?.avatar} alt="avatar" />
                        {/if}
                      </div>
                    </div>
                    <div>
                      <div class="font-medium">{conv.name}</div>
                      <div class="text-xs opacity-60 line-clamp-1">{lastMessageOf(conv.id)?.text ?? 'No messages yet'}</div>
                    </div>
                  </div>
                  {#if conv.unread > 0}<span class="badge badge-primary">{conv.unread}</span>{/if}
                </a>
              </li>
            {/each}
          </ul>
        {/if}

        {#if selectedTab === 'groups'}
          <ul class="menu p-2 overflow-hidden">
            {#each visibleConversations('groups') as conv}
              <li>
                <a class="justify-between {selectedConversationId===conv.id?'active':''}" onclick={() => selectConversation(conv.id)}>
                  <div class="flex items-center gap-3">
                    <div class="avatar">
                      <div class="w-8 rounded-full">
                        <img src={users.find(u=>u.id===conv.memberIds.find(id=>id!==me.id))?.avatar} alt="avatar" />
                      </div>
                    </div>
                    <div>
                      <div class="font-medium">{conv.name}</div>
                      <div class="text-xs opacity-60">{memberUsers(conv).length} members</div>
                    </div>
                  </div>
                  {#if conv.unread > 0}<span class="badge badge-primary">{conv.unread}</span>{/if}
                </a>
              </li>
            {/each}
          </ul>
        {/if}

        {#if selectedTab === 'people'}
          <ul class="menu p-2 overflow-hidden">
            {#each visiblePeople() as u}
              <li>
                <a onclick={() => startDM(u.id)}>
                  <div class="flex items-center gap-3">
                    <div class="avatar">
                      <div class="w-8 rounded-full">
                        <img src={u.avatar} alt="avatar" />
                      </div>
                    </div>
                    <div class="font-medium">{u.name}</div>
                  </div>
                  <span class="btn btn-ghost btn-xs">Message</span>
                </a>
              </li>
            {/each}
          </ul>
        {/if}
      </div>
    </aside>
  </div>
</div>

{#if createGroupOpen}
  <div class="modal modal-open">
    <div class="modal-box">
      <h3 class="font-bold text-lg">New Group</h3>
      <div class="mt-3 space-y-3">
        <input class="input input-bordered w-full" placeholder="Group name" bind:value={groupName} />
        <div class="h-48 overflow-auto rounded-box border border-base-300 p-2">
          {#each users.filter(u=>u.id!==me.id) as u}
            <label class="label cursor-pointer justify-start gap-3">
              <input
                type="checkbox"
                class="checkbox"
                value={u.id}
                onchange={(e:any)=>{ if(e.target.checked){ groupMemberPick=[...groupMemberPick,u.id] } else { groupMemberPick=groupMemberPick.filter(x=>x!==u.id) } }}
                checked={groupMemberPick.includes(u.id)}
              />
              <span class="label-text">{u.name}</span>
            </label>
          {/each}
        </div>
      </div>
      <div class="modal-action">
        <button class="btn btn-ghost" onclick={() => (createGroupOpen = false)}>Cancel</button>
        <button class="btn btn-primary" onclick={createGroup}>Create</button>
      </div>
    </div>
    <div class="modal-backdrop" onclick={() => (createGroupOpen = false)}></div>
  </div>
{/if}

{#if addMembersOpen}
  <div class="modal modal-open">
    <div class="modal-box">
      <h3 class="font-bold text-lg">Add Members</h3>
      <div class="mt-3 space-y-3">
        <div class="h-48 overflow-auto rounded-box border border-base-300 p-2">
          {#each candidatesForGroup() as u}
            <label class="label cursor-pointer justify-start gap-3">
              <input
                type="checkbox"
                class="checkbox"
                value={u.id}
                onchange={(e:any)=>{ if(e.target.checked){ addMemberPick=[...addMemberPick,u.id] } else { addMemberPick=addMemberPick.filter(x=>x!==u.id) } }}
                checked={addMemberPick.includes(u.id)}
              />
              <span class="label-text">{u.name}</span>
            </label>
          {/each}
        </div>
      </div>
      <div class="modal-action">
        <button class="btn btn-ghost" onclick={() => (addMembersOpen = false)}>Cancel</button>
        <button class="btn btn-primary" onclick={addMembersToCurrent}>Add</button>
      </div>
    </div>
    <div class="modal-backdrop" onclick={() => (addMembersOpen = false)}></div>
  </div>
{/if}

<style>
  :global(html), :global(body) { height: 100%; overflow: hidden; }
  .chat-bubble { max-width: 85%; word-break: break-word; }
</style>
