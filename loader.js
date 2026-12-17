let debug = true; //Turns on or off debug console messages.
let wordCorrectionThreshold = 0.7; //How close the inputted word needs to be to a word in the model to be corrected else it will go to the model uncorrrected.

let modelInputWords = []
let model;

function loadModel(modelPath) {
	try {
		fetch(modelPath).then(response => response.text()).then(fileContent => {
			model = JSON.parse(fileContent);
			if (debug) {
				console.debug('Loaded model file.');
			}

					modelInputWords = [];
			for (let modelItemCounter = 0; modelItemCounter < model.items.length; modelItemCounter++) {
				for(let modelInputCounter = 0; modelInputCounter < model.items[modelItemCounter].inputs.length; modelInputCounter++) {
					const words = model.items[modelItemCounter].inputs[modelInputCounter].replace(/[.!?,:]/g, '').split(' ');
					for (let inputWordCounter = 0; inputWordCounter < words.length; inputWordCounter++) {
						if (!modelInputWords.includes(words[inputWordCounter])) {
							modelInputWords.push(words[inputWordCounter]);
						}
					}
				}
			}
			set_valid_word_list(modelInputWords);
			if (debug) {
				console.debug('Loaded model words.');
			}
		});
	} catch(error) {
		console.error('Failed to load model: ' + error);
	}
}

function getModelMetadata() {
	return model.metaData
}
function getModel() {
	return model
}
function setWordCorrectionThreshold(threshold) {
	WordCorrectionThreshold = threshold;
}

function setDebug(value) {
	if (value !== true || value !== false) {
		console.error('setDebug() only accepts true or false');
	}
	debug = value;
}

function sendMessage(message) {
	const originalMessageWords = message.replace(/[.!?,:]/g, '').split(' ');
	let correctedMessage = '';
	for (let wordCorrectionCounter = 0; wordCorrectionCounter < originalMessageWords.length; wordCorrectionCounter++) {
		if (wordCorrectionCounter < originalMessageWords.length - 1) {
			if (find_similar(originalMessageWords[wordCorrectionCounter], wordCorrectionThreshold)[0][0] === undefined) {
				correctedMessage += originalMessageWords[wordCorrectionCounter] + ' ';
			} else {
				correctedMessage += find_similar(originalMessageWords[wordCorrectionCounter], wordCorrectionThreshold)[0][0] + ' ';
			}
		} else {
			if (find_similar(originalMessageWords[wordCorrectionCounter], wordCorrectionThreshold)[0][0] === undefined) {
				correctedMessage += originalMessageWords[wordCorrectionCounter];
			} else {
				correctedMessage += find_similar(originalMessageWords[wordCorrectionCounter], wordCorrectionThreshold)[0][0];
			}
		}
	}
	console.log(correctedMessage);
	if (correctedMessage === undefined) { //if the spellcheck can't find a word run the message trugh the mode lanyway for a possble partual match.
		correctedMessage = message;
	}
	//search for exact match
	for (let i = 0; i < model.items.length; i++){
		for (let inputsCounter = 0; inputsCounter < model.items[i].inputs.length; inputsCounter++) {
			if (model.items[i].inputs[inputsCounter].toLowerCase() == correctedMessage.toLowerCase()) {
				if (debug) {
					console.log('Found exact match: (' + i + ',' + inputsCounter + ')');
				}
				return parseVariables(model.items[i].output);
			}
		}
	}

	//search shortest contaigning match
	let matches = []
	for (let i = 0; i < model.items.length; i++){
		for (let inputsCounter = 0; inputsCounter < model.items[i].inputs.length; inputsCounter++) {
			if (model.items[i].inputs[inputsCounter].toLowerCase().includes(correctedMessage.toLowerCase())) {
				matches.push({'inputPhrase': model.items[i].inputs[inputsCounter], 'itemNR': i, 'inputNR': inputsCounter});
			}
		}
	}

	if (matches.length > 0) { //find shortest input contaigning message
		let shortestInput = null;
		for (let i = 0; i < matches.length; i++){
			if (shortestInput === null || matches[i].inputPhrase.length < shortestInput.inputPhrase.length) {
				shortestInput = matches[i];
			}
		}
		if (debug) {
			console.log('Found partual match: (' + shortestInput.itemNR + ',' + shortestInput.inputNR + ')');
		}
		return parseVariables(model.items[shortestInput.itemNR].output);
	}
	console.error('Found no match');
	return model.noMatchOutputs[Math.floor(Math.random() * model.noMatchOutputs.length)];
}

function parseVariables(message) {
	let startOfVariableID = null;
	let variableID;
	let VariableStartEndCouter = 0
	for (;VariableStartEndCouter < message.length; VariableStartEndCouter++) {
		if (message.split('')[VariableStartEndCouter] == '^') {
			if (startOfVariableID == null) {
				startOfVariableID = VariableStartEndCouter + 1;
			} else {
				variableID = message.slice(startOfVariableID, VariableStartEndCouter);
				let variableValue;

				//variable sources
				for (let staticVariableCounter = 0; staticVariableCounter < model.staticVariables.length; staticVariableCounter++) {
					if (model.staticVariables[staticVariableCounter].ID === variableID) {
						variableValue = model.staticVariables[staticVariableCounter].value;
						continue;
					}
				}

				message = message.slice(0, startOfVariableID - 1) + variableValue + message.slice(VariableStartEndCouter + 1)
				startOfVariableID = null;
			}
		}
	}
	return(message)
}


//License of code below:

// MIT License

// Copyright (c) 2018 Michael Wehar

// Permission is hereby granted, free of charge, to any person obtaining a copy
// of this software and associated documentation files (the "Software"), to deal
// in the Software without restriction, including without limitation the rights
// to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
// copies of the Software, and to permit persons to whom the Software is
// furnished to do so, subject to the following conditions:

// The above copyright notice and this permission notice shall be included in all
// copies or substantial portions of the Software.

// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
// IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
// FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
// AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
// LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
// OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
// SOFTWARE.

// Created by Michael Wehar
var valid_word_list;

function set_valid_word_list(word_list){
    valid_word_list = word_list;
}

function find_similar(word, score_thresh){
    var max_size = 10;
    var top_words = [];
    var top_scores = [];

    for(var i = 0; i < valid_word_list.length; i++){
        // compute score
        var element = valid_word_list[i];
        var temp_score = score(word, element);
        
        if(score_thresh < temp_score){
            // check if it is a top score
            var index = getListIndex(top_scores, temp_score);
            if(index < max_size){
                top_words.splice(index, 0, element);
                top_scores.splice(index, 0, temp_score);
                
                if(top_words.length > max_size){
                    top_words.pop();
                    top_scores.pop();
                }
            }
        }
    }
    
    return [top_words, top_scores];
}

function getListIndex(scores, x){
    for(var i = 0; i < scores.length; i++){
        if(x > scores[i]) return i;
    }
    return scores.length;
}

function score(x, y){
    var length_weight = 0.3;
    var match_weight = 0.5;
    var shift_weight = 0.2;
    
    return length_weight * length_score(x,y) + match_weight * match_score(x,y)
                                             + shift_weight * shift_score(x,y);
}

function length_score(x, y){
    var diff = Math.abs(x.length - y.length);
    return Math.max(1.0 - diff / 4, 0);
}

function match_score(x, y){
    var length = Math.min(x.length, y.length);
    if(length <= 0) return 0.0; 
    
    var total = 0;
    for(var i = 0; i < length; i++){
        if(x.charAt(i) == y.charAt(i)) total++;
    }
    
    var diff = length - total;
    return Math.max(1.0 - diff / 5, 0);
}

function shift_score(x, y){
    var l2 = match_score(x.substring(2), y);
    var l1 = match_score(x.substring(1), y);
    var c = match_score(x, y);
    var r1 = match_score(x, y.substring(1));
    var r2 = match_score(x, y.substring(2));
    
    return Math.max(l2, l1, c, r1, r2);
}