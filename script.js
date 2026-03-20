const STORAGE_KEYS = {
  clients: 'emepos.proposal-builder.clients.v2',
  proposals: 'emepos.proposal-builder.proposals.v2'
};

const LEGACY_STORAGE_KEYS = {
  clients: 'emepos.proposal-builder.clients.v1',
  proposals: 'emepos.proposal-builder.proposals.v1'
};

const PAYMENT_TOTAL_TOKEN = '[Calculado Automaticamente]';

const createRecordId = (prefix) => {
  if (window.crypto && typeof window.crypto.randomUUID === 'function') {
    return `${prefix}-${window.crypto.randomUUID()}`;
  }

  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
};

const nowIso = () => new Date().toISOString();

const formatCurrency = (value) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(Number(value) || 0);
};

const formatSavedAt = (value) => {
  if (!value) {
    return 'Sem data';
  }

  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short'
  }).format(new Date(value));
};

const loadCollection = (key) => {
  try {
    const raw = window.localStorage.getItem(key);

    if (!raw) {
      return [];
    }

    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error(`Falha ao carregar ${key}.`, error);
    return [];
  }
};

const loadCollectionWithFallback = (primaryKey, fallbackKey) => {
  const primary = loadCollection(primaryKey);

  if (primary.length || !fallbackKey) {
    return primary;
  }

  const fallback = loadCollection(fallbackKey);

  if (fallback.length) {
    saveCollection(primaryKey, fallback);
  }

  return fallback;
};

const saveCollection = (key, collection) => {
  try {
    window.localStorage.setItem(key, JSON.stringify(collection));
  } catch (error) {
    console.error(`Falha ao salvar ${key}.`, error);
  }
};

const createDefaultCostItem = () => ({
  id: createRecordId('item'),
  description: 'Consolidação e Finalização de Vídeo',
  qty: 1,
  price: 2000
});

const normalizeCostItems = (items) => {
  if (!Array.isArray(items) || !items.length) {
    return [createDefaultCostItem()];
  }

  return items.map((item) => ({
    id: item.id || createRecordId('item'),
    description: item.description || '',
    qty: Number(item.qty) || 0,
    price: Number(item.price) || 0
  }));
};

const normalizeClient = (client) => {
  const createdAt = client.createdAt || nowIso();
  const updatedAt = client.updatedAt || createdAt;

  return {
    id: client.id || createRecordId('client'),
    company: (client.company || '').trim(),
    name: (client.name || '').trim(),
    email: (client.email || '').trim(),
    phone: (client.phone || '').trim(),
    notes: (client.notes || '').trim(),
    createdAt,
    updatedAt
  };
};

const normalizeProposal = (proposal) => {
  const createdAt = proposal.createdAt || nowIso();
  const updatedAt = proposal.updatedAt || createdAt;

  return {
    id: proposal.id || createRecordId('proposal'),
    proposalId: (proposal.proposalId || '').trim(),
    clientId: proposal.clientId || '',
    clientSnapshot: {
      company: proposal.clientSnapshot?.company || '',
      name: proposal.clientSnapshot?.name || '',
      email: proposal.clientSnapshot?.email || '',
      phone: proposal.clientSnapshot?.phone || '',
      notes: proposal.clientSnapshot?.notes || ''
    },
    project: proposal.project || '',
    date: proposal.date || '',
    objective: proposal.objective || '',
    technicalScope: proposal.technicalScope || '',
    specs: proposal.specs || '',
    inputReq: proposal.inputReq || '',
    operational: proposal.operational || '',
    timeline: proposal.timeline || '',
    payment: proposal.payment || '',
    formalization: proposal.formalization || '',
    observations: proposal.observations || '',
    costItems: normalizeCostItems(proposal.costItems),
    createdAt,
    updatedAt
  };
};

const getClientLabel = (client) => {
  return (client?.company || client?.name || '').trim();
};

const getClientResponsible = (client) => {
  return (client?.name || '').trim();
};

const getPaymentPreviewText = (rawValue, total) => {
  if (!rawValue.includes(PAYMENT_TOTAL_TOKEN)) {
    return rawValue;
  }

  return rawValue.replaceAll(PAYMENT_TOTAL_TOKEN, formatCurrency(total));
};

const navClients = document.getElementById('nav-clients');
const navProposals = document.getElementById('nav-proposals');
const viewClients = document.getElementById('view-clients');
const viewProposals = document.getElementById('view-proposals');

const clientLibrary = document.getElementById('client-library');
const selectedClientBadge = document.getElementById('selected-client-badge');
const clientFormTitle = document.getElementById('client-form-title');
const clientStatus = document.getElementById('client-status');

const fClientCompany = document.getElementById('f-client-company');
const fClientName = document.getElementById('f-client-name');
const fClientEmail = document.getElementById('f-client-email');
const fClientPhone = document.getElementById('f-client-phone');
const fClientNotes = document.getElementById('f-client-notes');

const btnNewClient = document.getElementById('btn-new-client');
const btnSaveClient = document.getElementById('btn-save-client');
const btnDeleteClient = document.getElementById('btn-delete-client');
const btnGoProposals = document.getElementById('btn-go-proposals');

const proposalClientSummary = document.getElementById('proposal-client-summary');
const proposalClientEmpty = document.getElementById('proposal-client-empty');
const proposalClientDetails = document.getElementById('proposal-client-details');
const selectedClientName = document.getElementById('selected-client-name');
const selectedClientContact = document.getElementById('selected-client-contact');
const selectedClientEmail = document.getElementById('selected-client-email');
const selectedClientPhone = document.getElementById('selected-client-phone');
const selectedClientNotes = document.getElementById('selected-client-notes');

const proposalStatus = document.getElementById('proposal-status');
const proposalLibraryPanel = document.getElementById('proposal-library-panel');
const proposalCount = document.getElementById('proposal-count');
const proposalLibrary = document.getElementById('proposal-library');
const proposalsGrid = document.querySelector('.proposals-grid');
const proposalGuard = document.getElementById('proposal-guard');
const proposalEditor = document.getElementById('proposal-editor');

const btnChangeClient = document.getElementById('btn-change-client');
const btnNewProposal = document.getElementById('btn-new-proposal');
const btnSaveProposal = document.getElementById('btn-save-proposal');
const btnGenerateId = document.getElementById('btn-generate-id');
const btnPrint = document.getElementById('btn-print');
const btnAddItem = document.getElementById('btn-add-item');

const fClientDisplay = document.getElementById('f-client-display');
const fProject = document.getElementById('f-project');
const fDate = document.getElementById('f-date');
const fId = document.getElementById('f-id');
const fObjective = document.getElementById('f-objective');
const fTechnicalScope = document.getElementById('f-technical-scope');
const fSpecs = document.getElementById('f-specs');
const fInputReq = document.getElementById('f-input-req');
const fOperational = document.getElementById('f-operational');
const fTimeline = document.getElementById('f-timeline');
const fPayment = document.getElementById('f-payment');
const fFormalization = document.getElementById('f-formalization');
const fObservations = document.getElementById('f-observations');
const costItemsContainer = document.getElementById('cost-items-container');

const pClient = document.getElementById('p-client');
const pClientContact = document.getElementById('p-client-contact');
const pClientEmail = document.getElementById('p-client-email');
const pClientPhone = document.getElementById('p-client-phone');
const pProject = document.getElementById('p-project');
const pDate = document.getElementById('p-date');
const pId = document.getElementById('p-id');
const pObjective = document.getElementById('p-objective');
const pTechnicalScope = document.getElementById('p-technical-scope');
const pSpecs = document.getElementById('p-specs');
const pInputReq = document.getElementById('p-input-req');
const pOperational = document.getElementById('p-operational');
const pTimeline = document.getElementById('p-timeline');
const pPayment = document.getElementById('p-payment');
const pFormalization = document.getElementById('p-formalization');
const pObservations = document.getElementById('p-observations');
const pCostItems = document.getElementById('p-cost-items');
const pTotal = document.getElementById('p-total');

const defaultProposalTemplate = {
  project: fProject.value,
  date: fDate.value,
  objective: fObjective.value,
  technicalScope: fTechnicalScope.value,
  specs: fSpecs.value,
  inputReq: fInputReq.value,
  operational: fOperational.value,
  timeline: fTimeline.value,
  payment: fPayment.value,
  formalization: fFormalization.value,
  observations: fObservations.value,
  costItems: normalizeCostItems([createDefaultCostItem()])
};

let clients = loadCollectionWithFallback(STORAGE_KEYS.clients, LEGACY_STORAGE_KEYS.clients).map(normalizeClient);
let proposals = loadCollectionWithFallback(STORAGE_KEYS.proposals, LEGACY_STORAGE_KEYS.proposals).map(normalizeProposal);
let costItems = normalizeCostItems(defaultProposalTemplate.costItems);

let currentView = 'clients';
let selectedClientId = '';
let clientEditorId = clients[0]?.id || '';
let currentProposalRecordId = '';
let clientFormDirty = false;

const getClientDraft = () => ({
  company: fClientCompany.value.trim(),
  name: fClientName.value.trim(),
  email: fClientEmail.value.trim(),
  phone: fClientPhone.value.trim(),
  notes: fClientNotes.value.trim()
});

const getSelectedClient = () => {
  return clients.find((client) => client.id === selectedClientId) || null;
};

const getClientById = (clientId) => {
  return clients.find((client) => client.id === clientId) || null;
};

const getProposalById = (proposalId) => {
  return proposals.find((proposal) => proposal.id === proposalId) || null;
};

const getProposalCountForClient = (clientId) => {
  return proposals.filter((proposal) => proposal.clientId === clientId).length;
};

const getSelectedClientProposals = () => {
  if (!selectedClientId) {
    return [];
  }

  return proposals
    .filter((proposal) => proposal.clientId === selectedClientId)
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
};

const setClientForm = (client) => {
  fClientCompany.value = client?.company || '';
  fClientName.value = client?.name || '';
  fClientEmail.value = client?.email || '';
  fClientPhone.value = client?.phone || '';
  fClientNotes.value = client?.notes || '';
};

const resetProposalForm = ({ skipRender = false } = {}) => {
  currentProposalRecordId = '';
  fProject.value = defaultProposalTemplate.project;
  fDate.value = defaultProposalTemplate.date;
  fId.value = '';
  fObjective.value = defaultProposalTemplate.objective;
  fTechnicalScope.value = defaultProposalTemplate.technicalScope;
  fSpecs.value = defaultProposalTemplate.specs;
  fInputReq.value = defaultProposalTemplate.inputReq;
  fOperational.value = defaultProposalTemplate.operational;
  fTimeline.value = defaultProposalTemplate.timeline;
  fPayment.value = defaultProposalTemplate.payment;
  fFormalization.value = defaultProposalTemplate.formalization;
  fObservations.value = defaultProposalTemplate.observations;
  costItems = normalizeCostItems(defaultProposalTemplate.costItems);

  if (!skipRender) {
    renderAll();
  }
};

const loadClientIntoEditor = (clientId) => {
  const client = getClientById(clientId);
  clientEditorId = client?.id || '';
  clientFormDirty = false;
  setClientForm(client || {});
};

const startNewClient = () => {
  clientEditorId = '';
  clientFormDirty = false;
  setClientForm({});
  renderAll();
};

const setSelectedClient = (clientId, { switchView = false, preserveProposal = false, syncEditor = true } = {}) => {
  const client = getClientById(clientId);

  if (!client) {
    selectedClientId = '';
    if (!preserveProposal) {
      resetProposalForm({ skipRender: true });
    }
    if (switchView) {
      currentView = 'clients';
    }
    renderAll();
    return;
  }

  const changed = selectedClientId !== client.id;
  selectedClientId = client.id;

  if (syncEditor) {
    loadClientIntoEditor(client.id);
  }

  if (changed && !preserveProposal) {
    resetProposalForm({ skipRender: true });
  }

  if (switchView) {
    currentView = 'proposals';
  }

  renderAll();
};

const renderNavigation = () => {
  navClients.classList.toggle('is-active', currentView === 'clients');
  navProposals.classList.toggle('is-active', currentView === 'proposals');
  viewClients.classList.toggle('is-active', currentView === 'clients');
  viewProposals.classList.toggle('is-active', currentView === 'proposals');
};

const renderClientHeader = () => {
  const selectedClient = getSelectedClient();
  selectedClientBadge.textContent = selectedClient
    ? `Selecionado: ${getClientLabel(selectedClient) || 'Cliente sem nome'}`
    : 'Nenhum cliente selecionado';

  clientFormTitle.textContent = clientEditorId ? 'Editar Cliente' : 'Novo Cliente';

  if (clientEditorId) {
    clientStatus.textContent = clientFormDirty ? 'Alterações pendentes' : 'Cliente carregado';
  } else {
    clientStatus.textContent = getClientLabel(getClientDraft()) ? 'Cliente novo' : 'Pronto para salvar';
  }

  btnDeleteClient.disabled = !clientEditorId;
};

const renderClientLibrary = () => {
  clientLibrary.innerHTML = '';

  if (!clients.length) {
    const emptyState = document.createElement('div');
    emptyState.className = 'empty-state';
    emptyState.textContent = 'Nenhum cliente cadastrado ainda.';
    clientLibrary.appendChild(emptyState);
    return;
  }

  const sortedClients = [...clients].sort((a, b) => {
    return getClientLabel(a).localeCompare(getClientLabel(b), 'pt-BR');
  });

  sortedClients.forEach((client) => {
    const card = document.createElement('article');
    card.className = 'library-card';

    if (client.id === selectedClientId) {
      card.classList.add('is-selected');
    }

    if (client.id === clientEditorId) {
      card.classList.add('is-editing');
    }

    const title = document.createElement('h3');
    title.textContent = getClientLabel(client) || 'Cliente sem nome';

    const meta = document.createElement('div');
    meta.className = 'library-meta';

    const responsibleChip = document.createElement('span');
    responsibleChip.className = 'library-chip';
    responsibleChip.textContent = getClientResponsible(client) || 'Sem responsável';

    const countChip = document.createElement('span');
    countChip.className = 'library-chip muted';
    countChip.textContent = `${getProposalCountForClient(client.id)} proposta(s)`;

    meta.append(responsibleChip, countChip);

    const details = document.createElement('p');
    details.className = 'library-details';
    details.textContent = [client.email, client.phone].filter(Boolean).join(' • ') || 'Sem contato cadastrado';

    const footer = document.createElement('p');
    footer.className = 'library-details';
    footer.textContent = `Atualizado em ${formatSavedAt(client.updatedAt)}`;

    const actions = document.createElement('div');
    actions.className = 'library-actions';

    const editButton = document.createElement('button');
    editButton.type = 'button';
    editButton.className = 'btn btn-outline btn-small';
    editButton.dataset.action = 'edit-client';
    editButton.dataset.id = client.id;
    editButton.textContent = 'Editar';

    const selectButton = document.createElement('button');
    selectButton.type = 'button';
    selectButton.className = 'btn btn-secondary btn-small';
    selectButton.dataset.action = 'select-client';
    selectButton.dataset.id = client.id;
    selectButton.textContent = 'Usar em propostas';

    actions.append(editButton, selectButton);
    card.append(title, meta, details, footer, actions);
    clientLibrary.appendChild(card);
  });
};

const renderProposalClientSummary = () => {
  const client = getSelectedClient();
  const hasClient = Boolean(client);

  proposalClientEmpty.classList.toggle('is-hidden', hasClient);
  proposalClientDetails.classList.toggle('is-hidden', !hasClient);
  proposalClientSummary.classList.toggle('is-highlighted', hasClient);

  if (!client) {
    selectedClientName.textContent = '';
    selectedClientContact.textContent = '';
    selectedClientEmail.textContent = '';
    selectedClientPhone.textContent = '';
    selectedClientNotes.textContent = '';
    return;
  }

  selectedClientName.textContent = getClientLabel(client) || 'Cliente sem nome';
  selectedClientContact.textContent = `Responsável: ${getClientResponsible(client) || '-'}`;
  selectedClientEmail.textContent = `E-mail: ${client.email || '-'}`;
  selectedClientPhone.textContent = `Telefone: ${client.phone || '-'}`;
  selectedClientNotes.textContent = `Observações: ${client.notes || '-'}`;
};

const renderProposalLibrary = () => {
  proposalLibrary.innerHTML = '';

  const clientProposals = getSelectedClientProposals();
  proposalCount.textContent = `${clientProposals.length} proposta(s)`;

  if (!selectedClientId) {
    const emptyState = document.createElement('div');
    emptyState.className = 'empty-state';
    emptyState.textContent = 'Selecione um cliente para visualizar o banco de propostas.';
    proposalLibrary.appendChild(emptyState);
    return;
  }

  if (!clientProposals.length) {
    const emptyState = document.createElement('div');
    emptyState.className = 'empty-state';
    emptyState.textContent = 'Este cliente ainda não possui propostas salvas.';
    proposalLibrary.appendChild(emptyState);
    return;
  }

  clientProposals.forEach((proposal) => {
    const card = document.createElement('article');
    card.className = 'library-card';

    if (proposal.id === currentProposalRecordId) {
      card.classList.add('is-active');
    }

    const title = document.createElement('h3');
    title.textContent = proposal.project || proposal.proposalId || 'Proposta sem nome';

    const meta = document.createElement('div');
    meta.className = 'library-meta';

    const refChip = document.createElement('span');
    refChip.className = 'library-chip';
    refChip.textContent = proposal.proposalId || 'Sem ID';

    const dateChip = document.createElement('span');
    dateChip.className = 'library-chip muted';
    dateChip.textContent = formatSavedAt(proposal.updatedAt);

    meta.append(refChip, dateChip);

    const actions = document.createElement('div');
    actions.className = 'library-actions';

    const openButton = document.createElement('button');
    openButton.type = 'button';
    openButton.className = 'btn btn-secondary btn-small';
    openButton.dataset.action = 'open-proposal';
    openButton.dataset.id = proposal.id;
    openButton.textContent = 'Abrir';

    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.className = 'btn btn-danger btn-small';
    deleteButton.dataset.action = 'delete-proposal';
    deleteButton.dataset.id = proposal.id;
    deleteButton.textContent = 'Excluir';

    actions.append(openButton, deleteButton);
    card.append(title, meta, actions);
    proposalLibrary.appendChild(card);
  });
};

const renderProposalWorkspaceState = () => {
  const hasClient = Boolean(getSelectedClient());

  proposalGuard.classList.toggle('is-hidden', hasClient);
  proposalEditor.classList.toggle('is-locked', !hasClient);

  [btnNewProposal, btnSaveProposal, btnGenerateId, btnPrint, btnAddItem].forEach((button) => {
    button.disabled = !hasClient;
  });

  fClientDisplay.value = hasClient ? getClientLabel(getSelectedClient()) : 'Selecione um cliente na aba Clientes';
  
  // Toggle library visibility
  if (!currentProposalRecordId && hasClient) {
    proposalsGrid.classList.add('show-library');
  } else {
    proposalsGrid.classList.remove('show-library');
  }
};

const renderProposalStatus = () => {
  if (!selectedClientId) {
    proposalStatus.textContent = 'Sem cliente';
    btnSaveProposal.textContent = 'Salvar proposta';
    return;
  }

  if (!currentProposalRecordId) {
    proposalStatus.textContent = 'Nova proposta';
    btnSaveProposal.textContent = 'Salvar proposta';
    return;
  }

  const proposal = getProposalById(currentProposalRecordId);
  proposalStatus.textContent = proposal?.proposalId || 'Proposta salva';
  btnSaveProposal.textContent = 'Atualizar proposta';
};

const renderCostFormItems = () => {
  costItemsContainer.innerHTML = '';

  costItems.forEach((item) => {
    const wrapper = document.createElement('div');
    wrapper.className = 'cost-item';

    const descriptionGroup = document.createElement('div');
    const descriptionLabel = document.createElement('label');
    descriptionLabel.textContent = 'Item';
    const descriptionInput = document.createElement('input');
    descriptionInput.type = 'text';
    descriptionInput.value = item.description;
    descriptionInput.placeholder = 'Descrição';
    descriptionInput.addEventListener('input', (event) => {
      item.description = event.target.value;
      updatePreview();
    });
    descriptionGroup.append(descriptionLabel, descriptionInput);

    const qtyGroup = document.createElement('div');
    const qtyLabel = document.createElement('label');
    qtyLabel.textContent = 'Qtd';
    const qtyInput = document.createElement('input');
    qtyInput.type = 'number';
    qtyInput.min = '0';
    qtyInput.step = '0.1';
    qtyInput.value = item.qty;
    qtyInput.addEventListener('input', (event) => {
      item.qty = Number(event.target.value) || 0;
      updatePreview();
    });
    qtyGroup.append(qtyLabel, qtyInput);

    const priceGroup = document.createElement('div');
    const priceLabel = document.createElement('label');
    priceLabel.textContent = 'Valor Unit.';
    const priceInput = document.createElement('input');
    priceInput.type = 'number';
    priceInput.step = '0.01';
    priceInput.value = item.price;
    priceInput.addEventListener('input', (event) => {
      item.price = Number(event.target.value) || 0;
      updatePreview();
    });
    priceGroup.append(priceLabel, priceInput);

    const actions = document.createElement('div');
    actions.className = 'cost-item-actions';
    const removeButton = document.createElement('button');
    removeButton.type = 'button';
    removeButton.className = 'btn-remove';
    removeButton.textContent = '×';
    removeButton.title = 'Remover item';
    removeButton.addEventListener('click', () => {
      costItems = costItems.filter((costItem) => costItem.id !== item.id);
      if (!costItems.length) {
        costItems = [createDefaultCostItem()];
      }
      renderCostFormItems();
      updatePreview();
    });
    actions.appendChild(removeButton);

    wrapper.append(descriptionGroup, qtyGroup, priceGroup, actions);
    costItemsContainer.appendChild(wrapper);
  });
};

const updatePreview = () => {
  const client = getSelectedClient();
  const total = costItems.reduce((sum, item) => sum + item.qty * item.price, 0);

  pClient.textContent = getClientLabel(client) || '-';
  pClientContact.textContent = getClientResponsible(client) || '-';
  pClientEmail.textContent = client?.email || '-';
  pClientPhone.textContent = client?.phone || '-';
  pProject.textContent = fProject.value || '-';
  pDate.textContent = fDate.value || '-';
  pId.textContent = fId.value || 'Não gerado';

  pCostItems.innerHTML = '';
  costItems.forEach((item) => {
    const row = document.createElement('tr');

    const descriptionCell = document.createElement('td');
    descriptionCell.textContent = item.description || '-';

    const qtyCell = document.createElement('td');
    qtyCell.style.textAlign = 'center';
    qtyCell.textContent = String(item.qty);

    const priceCell = document.createElement('td');
    priceCell.style.textAlign = 'right';
    priceCell.textContent = formatCurrency(item.qty * item.price);

    row.append(descriptionCell, qtyCell, priceCell);
    pCostItems.appendChild(row);
  });

  pTotal.innerHTML = `<strong>${formatCurrency(total)}</strong>`;
  pObjective.textContent = fObjective.value;
  pTechnicalScope.textContent = fTechnicalScope.value;
  pSpecs.textContent = fSpecs.value;
  pInputReq.textContent = fInputReq.value;
  pOperational.textContent = fOperational.value;
  pTimeline.textContent = fTimeline.value;
  pPayment.textContent = getPaymentPreviewText(fPayment.value, total);
  pFormalization.textContent = fFormalization.value;
  pObservations.textContent = fObservations.value;
};

const renderAll = () => {
  renderNavigation();
  renderClientHeader();
  renderClientLibrary();
  renderProposalClientSummary();
  renderProposalLibrary();
  renderProposalWorkspaceState();
  renderProposalStatus();
  renderCostFormItems();
  updatePreview();
};

const saveClients = () => {
  saveCollection(STORAGE_KEYS.clients, clients);
};

const saveProposals = () => {
  saveCollection(STORAGE_KEYS.proposals, proposals);
};

const saveCurrentClient = ({ silent = false, openProposalWorkspace = false } = {}) => {
  const draft = getClientDraft();

  if (!draft.company && !draft.name) {
    if (!silent) {
      window.alert('Preencha pelo menos a empresa ou o responsável antes de salvar o cliente.');
    }
    return null;
  }

  const timestamp = nowIso();
  const previousEditorId = clientEditorId;
  const previousSelectedId = selectedClientId;
  const existingIndex = clients.findIndex((client) => client.id === clientEditorId);
  let savedClient;

  if (existingIndex >= 0) {
    savedClient = normalizeClient({
      ...clients[existingIndex],
      ...draft,
      updatedAt: timestamp
    });
    clients.splice(existingIndex, 1, savedClient);
  } else {
    savedClient = normalizeClient({
      id: createRecordId('client'),
      ...draft,
      createdAt: timestamp,
      updatedAt: timestamp
    });
    clients.unshift(savedClient);
  }

  clientEditorId = savedClient.id;
  clientFormDirty = false;
  const shouldSelectClient = openProposalWorkspace || (previousSelectedId && previousSelectedId === previousEditorId);
  const nextSelectedId = shouldSelectClient ? savedClient.id : previousSelectedId;
  const selectedChanged = nextSelectedId !== previousSelectedId;
  selectedClientId = nextSelectedId;

  if (selectedChanged && shouldSelectClient) {
    resetProposalForm({ skipRender: true });
  }

  if (openProposalWorkspace) {
    currentView = 'proposals';
  }

  saveClients();
  renderAll();

  if (!silent) {
    window.alert('Cliente salvo com sucesso.');
  }

  return savedClient;
};

const deleteCurrentClient = () => {
  if (!clientEditorId) {
    window.alert('Carregue um cliente para excluir.');
    return;
  }

  const linkedProposals = proposals.filter((proposal) => proposal.clientId === clientEditorId);

  if (linkedProposals.length) {
    window.alert('Este cliente possui propostas vinculadas. Exclua as propostas antes de remover o cadastro.');
    return;
  }

  const client = getClientById(clientEditorId);
  const clientName = getClientLabel(client) || 'cliente sem nome';

  if (!window.confirm(`Deseja excluir o cliente "${clientName}"?`)) {
    return;
  }

  clients = clients.filter((record) => record.id !== clientEditorId);

  if (selectedClientId === clientEditorId) {
    selectedClientId = '';
    resetProposalForm({ skipRender: true });
  }

  clientEditorId = clients[0]?.id || '';
  clientFormDirty = false;
  setClientForm(getClientById(clientEditorId) || {});

  saveClients();
  renderAll();
};

const ensureClientReadyForProposal = () => {
  const draft = getClientDraft();
  const hasDraft = Boolean(draft.company || draft.name || draft.email || draft.phone || draft.notes);

  if (clientFormDirty || (!clientEditorId && hasDraft)) {
    const saved = saveCurrentClient({ silent: true, openProposalWorkspace: true });
    if (!saved) {
      window.alert('Cadastre ou selecione um cliente antes de abrir propostas.');
      return null;
    }
    return saved;
  }

  if (clientEditorId) {
    const client = getClientById(clientEditorId);
    setSelectedClient(client.id, { switchView: true, syncEditor: true });
    return client;
  }

  if (selectedClientId) {
    currentView = 'proposals';
    renderAll();
    return getSelectedClient();
  }

  window.alert('Cadastre ou selecione um cliente primeiro.');
  return null;
};

const createProposalPayload = (client) => {
  const existingProposal = getProposalById(currentProposalRecordId);
  const timestamp = nowIso();

  return normalizeProposal({
    id: currentProposalRecordId || createRecordId('proposal'),
    proposalId: fId.value.trim(),
    clientId: client.id,
    clientSnapshot: {
      company: client.company,
      name: client.name,
      email: client.email,
      phone: client.phone,
      notes: client.notes
    },
    project: fProject.value.trim(),
    date: fDate.value.trim(),
    objective: fObjective.value,
    technicalScope: fTechnicalScope.value,
    specs: fSpecs.value,
    inputReq: fInputReq.value,
    operational: fOperational.value,
    timeline: fTimeline.value,
    payment: fPayment.value,
    formalization: fFormalization.value,
    observations: fObservations.value,
    costItems: normalizeCostItems(costItems),
    createdAt: existingProposal?.createdAt || timestamp,
    updatedAt: timestamp
  });
};

const generateId = () => {
  const client = getSelectedClient();

  if (!client) {
    window.alert('Selecione um cliente antes de gerar o ID da proposta.');
    return;
  }

  const dateObj = new Date();
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, '0');
  const day = String(dateObj.getDate()).padStart(2, '0');
  const initials = (getClientLabel(client) || 'EMP')
    .split(' ')
    .filter(Boolean)
    .map((word) => word[0])
    .join('')
    .substring(0, 3)
    .toUpperCase();
  const randomStr = Math.random().toString(36).substring(2, 6).toUpperCase();

  fId.value = `PRO-${initials}-${year}${month}${day}-${randomStr}`;
  updatePreview();
  renderProposalStatus();
};

const saveCurrentProposal = () => {
  const client = getSelectedClient();

  if (!client) {
    window.alert('Selecione um cliente antes de salvar a proposta.');
    return;
  }

  if (!fProject.value.trim()) {
    window.alert('Preencha o nome do projeto antes de salvar a proposta.');
    return;
  }

  if (!fId.value.trim()) {
    generateId();
  }

  const proposal = createProposalPayload(client);
  const existingIndex = proposals.findIndex((item) => item.id === currentProposalRecordId);

  if (existingIndex >= 0) {
    proposals.splice(existingIndex, 1, proposal);
  } else {
    proposals.unshift(proposal);
  }

  currentProposalRecordId = proposal.id;
  saveProposals();
  renderAll();
  window.alert('Proposta salva com sucesso.');
};

const openProposal = (proposalId) => {
  const proposal = getProposalById(proposalId);

  if (!proposal) {
    return;
  }

  const client = getClientById(proposal.clientId);

  if (!client) {
    window.alert('O cliente vinculado a esta proposta não foi encontrado.');
    return;
  }

  selectedClientId = client.id;
  clientEditorId = client.id;
  clientFormDirty = false;
  setClientForm(client);
  currentProposalRecordId = proposal.id;
  currentView = 'proposals';

  fProject.value = proposal.project;
  fDate.value = proposal.date;
  fId.value = proposal.proposalId;
  fObjective.value = proposal.objective;
  fTechnicalScope.value = proposal.technicalScope;
  fSpecs.value = proposal.specs;
  fInputReq.value = proposal.inputReq;
  fOperational.value = proposal.operational;
  fTimeline.value = proposal.timeline;
  fPayment.value = proposal.payment;
  fFormalization.value = proposal.formalization;
  fObservations.value = proposal.observations;
  costItems = normalizeCostItems(proposal.costItems);

  renderAll();
};

const deleteProposal = (proposalId) => {
  const proposal = getProposalById(proposalId);

  if (!proposal) {
    return;
  }

  if (!window.confirm(`Deseja excluir a proposta "${proposal.project || proposal.proposalId}"?`)) {
    return;
  }

  proposals = proposals.filter((item) => item.id !== proposalId);

  if (currentProposalRecordId === proposalId) {
    resetProposalForm({ skipRender: true });
  }

  saveProposals();
  renderAll();
};

navClients.addEventListener('click', () => {
  currentView = 'clients';
  renderAll();
});

navProposals.addEventListener('click', () => {
  if (!selectedClientId && !clientEditorId) {
    currentView = 'proposals';
    renderAll();
    return;
  }

  ensureClientReadyForProposal();
});

btnNewClient.addEventListener('click', startNewClient);
btnSaveClient.addEventListener('click', () => saveCurrentClient());
btnDeleteClient.addEventListener('click', deleteCurrentClient);
btnGoProposals.addEventListener('click', ensureClientReadyForProposal);
btnChangeClient.addEventListener('click', () => {
  currentView = 'clients';
  renderAll();
});

btnNewProposal.addEventListener('click', () => resetProposalForm());
btnSaveProposal.addEventListener('click', saveCurrentProposal);
btnGenerateId.addEventListener('click', generateId);
btnPrint.addEventListener('click', () => {
  if (!selectedClientId) {
    window.alert('Selecione um cliente antes de exportar a proposta.');
    return;
  }

  if (!fId.value) {
    if (!window.confirm('O ID da proposta ainda não foi gerado. Deseja gerar um agora antes de exportar?')) {
      window.print();
      return;
    }

    generateId();
    window.setTimeout(() => window.print(), 100);
    return;
  }

  window.print();
});

btnAddItem.addEventListener('click', () => {
  costItems.push({
    id: createRecordId('item'),
    description: 'Novo item de edição',
    qty: 1,
    price: 0
  });
  renderCostFormItems();
  updatePreview();
});

[fClientCompany, fClientName, fClientEmail, fClientPhone, fClientNotes].forEach((input) => {
  input.addEventListener('input', () => {
    clientFormDirty = true;
    renderClientHeader();
  });
});

[
  fProject,
  fDate,
  fObjective,
  fTechnicalScope,
  fSpecs,
  fInputReq,
  fOperational,
  fTimeline,
  fPayment,
  fFormalization,
  fObservations
].forEach((input) => {
  input.addEventListener('input', updatePreview);
});

clientLibrary.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action]');

  if (!button) {
    return;
  }

  const action = button.dataset.action;
  const targetId = button.dataset.id;

  if (action === 'edit-client') {
    loadClientIntoEditor(targetId);
    currentView = 'clients';
    renderAll();
  }

  if (action === 'select-client') {
    setSelectedClient(targetId, { switchView: true, syncEditor: true });
  }
});

proposalLibrary.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action]');

  if (!button) {
    return;
  }

  const action = button.dataset.action;
  const targetId = button.dataset.id;

  if (action === 'open-proposal') {
    openProposal(targetId);
  }

  if (action === 'delete-proposal') {
    deleteProposal(targetId);
  }
});

if (clientEditorId) {
  loadClientIntoEditor(clientEditorId);
} else {
  startNewClient();
}

renderAll();
