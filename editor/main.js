//Menu bar dropdowns
for (let currentDropdownNR = 0; currentDropdownNR < document.getElementsByClassName('menuBarDropdown').length; currentDropdownNR++) { //Add the event listener to all menu bar dropdowns.
	const currentDropdown = document.getElementsByClassName('menuBarDropdown')[currentDropdownNR];
	currentDropdown.children[0].addEventListener('click', (event) => { //If the dropdown button is clicked show the dropdown content(menuBarDropdownContent).
		const clickedDropdownHidden = currentDropdown.children[1].style.display !== 'flex'; //Check if the dropdown that was clicked was already open before closing all.
		for (let hideDropdownNR = 0; hideDropdownNR < document.getElementsByClassName('menuBarDropdown').length; hideDropdownNR++) { //Hide all dropdowns.
			document.getElementsByClassName('menuBarDropdown')[hideDropdownNR].children[1].style.display = 'none';
		}
		if (clickedDropdownHidden) {
			currentDropdown.children[1].style.display = 'flex'; //currentDropdown.children[1] : <div class="menuBarDropdownContent">
		} else {
			currentDropdown.children[1].style.display = 'none';
		}
	}); 
	for (let currentDropdownMenuButtonNR = 0; currentDropdownMenuButtonNR < currentDropdown.children[1].children.length; currentDropdownMenuButtonNR++) { //Hide the dropdown when an option is clicked.
		currentDropdown.children[1].children[currentDropdownMenuButtonNR].addEventListener('click', (event) => {
			currentDropdown.children[1].style.display = 'none';
		});
	};
};

document.addEventListener('click', (event) => {
	if (!event.target.classList.contains("menuBarButton")) {
		for (let hideDropdownNR = 0; hideDropdownNR < document.getElementsByClassName('menuBarDropdown').length; hideDropdownNR++) { //Hide all dropdowns.
			document.getElementsByClassName('menuBarDropdown')[hideDropdownNR].children[1].style.display = 'none';
		}
	}
});

let modelTemplate = {"metaData": {"name": "test1", "dataVersion": 0.1},"staticVariables": {},"noMatchOutputs": ["Oops, no match found."],"items": []};
let model = modelTemplate;
let editingItem = null;
let editItemInputInputs = [];
let editItemUnappliedInputs = []
let editStaticVariablesInputs = [];
let menuOpen = false;

updateModelItemsList();

document.getElementById('ModelOpener').addEventListener('change', function(){
	document.getElementById('ModelOpener').files[0].text().then((modelText) => {
		model = JSON.parse(modelText);
		updateModelItemsList();
	})
})


document.addEventListener('keydown', (event) => {
	if (event.ctrlKey && !event.shiftKey && event.key.toLowerCase() == 'i' && !menuOpen) {
		newItem();
	}
});

document.addEventListener('keydown', (event) => {
	if (event.ctrlKey && event.key.toLowerCase() == 'v' && !menuOpen) {
		editStaticVariables();
	}
});

function updateModelItemsList() {
	const modelItemsDiv = document.getElementById('modelItems');
	modelItemsDiv.innerHTML = '';
	
	if (model.items.length === 0) {
		modelItemsDiv.innerHTML = '<center><h1>Click on (Edit -> New item) to begin</h1><h2>or <button class="popoverButton">View the Documentation</button><span>.</span></center>';
	}
	
	for (let modelItemCounter = 0; modelItemCounter < model.items.length; modelItemCounter++) {
		let ItemContainer = document.createElement('div');
		ItemContainer.classList.add('ItemContainer');
		modelItemsDiv.appendChild(ItemContainer);

		const itemPropertiesContainer = document.createElement('div');
		itemPropertiesContainer.classList.add('itemPropertiesContainer');
		ItemContainer.appendChild(itemPropertiesContainer);
		
		const outputText = document.createElement('span');
		outputText.innerText = model.items[modelItemCounter].output;
		itemPropertiesContainer.appendChild(outputText);
		
		const hr = document.createElement('hr');
		hr.style.width = '100%';
		itemPropertiesContainer.appendChild(hr);
		
		for (let itemInputCounter = model.items[modelItemCounter].inputs.length - 1; itemInputCounter > -1; itemInputCounter--) {
			const inputsText = document.createElement('span');
			inputsText.innerText = model.items[modelItemCounter].inputs[itemInputCounter];
			itemPropertiesContainer.appendChild(inputsText);
		}

		const itemActionsContainer = document.createElement('div');
		itemActionsContainer.classList.add('itemActionsContainer');
		ItemContainer.appendChild(itemActionsContainer);

		const deleteItemButton = document.createElement('button');
		deleteItemButton.innerText = 'Delete';
		deleteItemButton.classList.add('popoverButton');
		deleteItemButton.onclick = () => { model.items.splice(modelItemCounter, 1); updateModelItemsList(); };
		itemActionsContainer.appendChild(deleteItemButton);

		const editItemButton = document.createElement('button');
		editItemButton.innerText = 'Edit';
		editItemButton.classList.add('popoverButton');
		editItemButton.onclick = () => { editItem(modelItemCounter); };
		itemActionsContainer.appendChild(editItemButton);
	}
}

function editItem(itemIndex) {
	menuOpen = true;
	document.getElementById('popoverBg').style.display = 'block';
	document.getElementById('editDialog').style.display = 'flex';
	editingItem = itemIndex;
	if (model.items[editingItem] === undefined) {
		document.getElementById('editItemOutput').value = '';
	} else {
		document.getElementById('editItemOutput').value = model.items[editingItem].output;
	}
	if (model.items[editingItem] === undefined) {
		editItemUnappliedInputs = []; //If creating a new item.
	} else {
		editItemUnappliedInputs = model.items[editingItem].inputs;
	}
	editItemUpdateInputsList();
}

function editItemUpdateInputsList() {
	editItemInputs.innerHTML = '';
	editItemInputInputs = [];
	for (let inputCounter = editItemUnappliedInputs.length - 1; inputCounter > -1; inputCounter--) {
		let inputContainer = document.createElement('div');
		document.getElementById('editItemInputs').appendChild(inputContainer);
		let input = document.createElement('input');
		input.value = editItemUnappliedInputs[inputCounter];
		inputContainer.appendChild(input);
		editItemInputInputs.unshift(input); //Put the inputs the right way arround;
		
		let removeButton = document.createElement('button');
		removeButton.onclick = () => { editItemSaveUnappliedInputs(); editItemUnappliedInputs.splice(inputCounter, 1); editItemUpdateInputsList(); };
		removeButton.innerText = 'Delete';
		removeButton.classList.add('popoverButton');
		inputContainer.appendChild(removeButton);
	}
}

function editItemSaveUnappliedInputs() {
	editItemUnappliedInputs = [];
	for (let inputCounter = 0; inputCounter < editItemInputInputs.length; inputCounter++) {
		editItemUnappliedInputs.push(editItemInputInputs[inputCounter].value);
	}
}

function editItemOk() {
	editItemSaveUnappliedInputs();
	model.items[editingItem] = {}; //For if creatng a new item.
	model.items[editingItem].output = document.getElementById('editItemOutput').value;
	model.items[editingItem].inputs = editItemUnappliedInputs;
	editingItem = null;
	document.getElementById('editDialog').style.display = 'none';
	document.getElementById('popoverBg').style.display = 'none';
	updateModelItemsList();
	menuOpen = false;
}

function editItemNewInput() {
	editItemSaveUnappliedInputs();
	editItemUnappliedInputs.push('');
	editItemUpdateInputsList();
	editItemInputInputs[editItemInputInputs.length - 1].focus();
}

function cancelEditingItem() {
	document.getElementById('editDialog').style.display = 'none';
	document.getElementById('popoverBg').style.display = 'none';
	editingItem = null;
	menuOpen = false;
}

function editMetadata() {
	document.getElementById('editMetadataDialog').style.display = 'flex';
	document.getElementById('popoverBg').style.display = 'block';
	document.getElementById('editMetadataInput').value = JSON.stringify(model.metaData);
	menuOpen = true;
}

function editMetadataOk() {
	try {
		model.metaData = JSON.parse(document.getElementById('editMetadataInput').value);
		document.getElementById('editMetadataDialog').style.display = 'none';
		document.getElementById('popoverBg').style.display = 'none';
		menuOpen = false;
	} catch(error) {
		alert(error);
	}
}

function newModel() {
	if (model != modelTemplate) {
		if (confirm('Are you sure you want to overwride the current model?')) {
			model = null;
		}
	}
}

function newItem() {
	editItem(model.items.length);
}

function downloadModel() {
	const downloadLink = document.createElement("a");
	const blob = new Blob([JSON.stringify(model)], {type: 'text/plain'});

	downloadLink.href = URL.createObjectURL(blob);
	downloadLink.download = model.metaData.name + '.stbcam';

	downloadLink.click();
}

function editStaticVariables() {
	menuOpen = true;
	document.getElementById('editStaticVariablesDialog').style.display = 'flex';
	document.getElementById('popoverBg').style.display = 'block';
	updateStaticVariablesList();
}

function updateStaticVariablesList() {
	editStaticVariablesInputs = [];
	const editStaticVariablesList = document.getElementById('editStaticVariablesList')
	editStaticVariablesList.innerHTML = '';
	for (let staticVariablesCounter = 0; staticVariablesCounter < model.staticVariables.length; staticVariablesCounter++) {
		let container = document.createElement('div');
		editStaticVariablesList.appendChild(container);
		
		let IDinput = document.createElement('input');
		IDinput.value = model.staticVariables[staticVariablesCounter].ID;
		editStaticVariablesInputs.push({'ID': IDinput, 'value': null});
		container.appendChild(IDinput);
		
		let valueInput = document.createElement('input');
		valueInput.value = model.staticVariables[staticVariablesCounter].value;
		editStaticVariablesInputs[staticVariablesCounter].value = valueInput;
		container.appendChild(valueInput);
	}
}

function editStaticVariablesSave() {
	model.staticVariables = [];
	for (let staticVariablesCounter = 0; staticVariablesCounter < editStaticVariablesInputs.length; staticVariablesCounter++) {
		model.staticVariables.push({'ID': editStaticVariablesInputs[staticVariablesCounter].ID.value, 'value': editStaticVariablesInputs[staticVariablesCounter].value.value});
	}
}

function editStaticVariablesNew() {
	model.staticVariables.push({'ID': '', 'value': ''});
	updateStaticVariablesList();
	editStaticVariablesSave();
	editStaticVariablesInputs[0].focus;
}

function editStaticVariablesOk() {
	editStaticVariablesSave();
	document.getElementById('editStaticVariablesDialog').style.display = 'none';
	document.getElementById('popoverBg').style.display = 'none';
	menuOpen = false;
}

function editNoMatchOutputs() {
	menuOpen = true;
	document.getElementById('editNoMatchOutputsDialog').style.display = 'flex';
	document.getElementById('popoverBg').style.display = 'block';
	updateNoMatchOutputsList();
}

let editNoMatchOutputsInputs = []
function updateNoMatchOutputsList() {
	const editNoMatchOutputsList = document.getElementById('editNoMatchOutputsList')
	editNoMatchOutputsList.innerHTML = '';
	editNoMatchOutputsInputs = []
	for (let noMatchOutputsCounter = model.noMatchOutputs.length - 1; noMatchOutputsCounter > -1 ; noMatchOutputsCounter--) {
		let outputContainer = document.createElement('div');
		let input = document.createElement('input');
		input.value = model.noMatchOutputs[noMatchOutputsCounter];
		outputContainer.appendChild(input);
		let deleteButton = document.createElement('button');
		deleteButton.innerText = 'Delete';
		deleteButton.classList.add('popoverButton');
		deleteButton.onclick = () => { deleteNoMatchOutput(noMatchOutputsCounter); };
		outputContainer.appendChild(deleteButton)
		editNoMatchOutputsInputs.push(input);
		editNoMatchOutputsList.appendChild(outputContainer);
	}
}

function saveNoMatchOutputs() {
	model.noMatchOutputs = [];
	for (let noMatchOutputsCounter = editNoMatchOutputsInputs.length - 1; noMatchOutputsCounter > -1 ; noMatchOutputsCounter--) {
		model.noMatchOutputs.push(editNoMatchOutputsInputs[noMatchOutputsCounter].value);
	}
}

function addNoMatchOutput() {
	saveNoMatchOutputs();
	model.noMatchOutputs.push('');
	updateNoMatchOutputsList();
	editNoMatchOutputsInputs[0].focus();
}

function deleteNoMatchOutput(index) {
	saveNoMatchOutputs();
	model.noMatchOutputs.splice(index, 1);
	updateNoMatchOutputsList();
}

function closeEditNoMatchOutputs() {
	saveNoMatchOutputs();
	document.getElementById('editNoMatchOutputsDialog').style.display = 'none';
	document.getElementById('popoverBg').style.display = 'none';
	menuOpen = false;
}