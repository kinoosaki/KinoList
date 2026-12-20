//begin "graphql.js"
const queryMediaListManga = `
query($name: String!, $listType: MediaType){
	MediaListCollection(userName: $name, type: $listType){
		lists{
			name
			isCustomList
			entries{
				... mediaListEntry
			}
		}
	}
}

fragment mediaListEntry on MediaList{
	mediaId
	status
	progress
	progressVolumes
	repeat
	notes
	startedAt{
		year
		month
		day
	}
	media{
		chapters
		volumes
		format
		title{romaji native english}
		tags{name}
		genres
		meanScore
	}
	scoreRaw: score(format: POINT_100)
}
`;

const queryMediaListAnime = `
query($name: String!, $listType: MediaType){
	MediaListCollection(userName: $name, type: $listType){
		lists{
			name
			isCustomList
			entries{
				... mediaListEntry
			}
		}
	}
}

fragment mediaListEntry on MediaList{
	mediaId
	status
	progress
	repeat
	notes
	startedAt{
		year
		month
		day
	}
	media{
		episodes
		duration
		nextAiringEpisode{episode}
		format
		title{romaji native english}
		tags{name}
		genres
		meanScore
		studios{nodes{isAnimationStudio id name}}
	}
	scoreRaw: score(format: POINT_100)
}
`;

const queryMediaListStaff = `
query($name: String!, $listType: MediaType){
	MediaListCollection(userName: $name, type: $listType){
		lists{
			entries{
				... mediaListEntry
			}
		}
	}
}

fragment mediaListEntry on MediaList{
	mediaId
	media{
		a:staff(sort:ID,page:1){nodes{id name{first last}}}
		b:staff(sort:ID,page:2){nodes{id name{first last}}}
	}
}
`;

const queryMediaListStaff_simple = `
query($name: String!, $listType: MediaType){
	MediaListCollection(userName: $name, type: $listType){
		lists{
			entries{
				mediaId
				media{
					staff{edges{node{id languageV2 name{first last} primaryOccupations} role}}
				}
			}
		}
	}
}
`;

const queryMediaListCompat = `
query($name: String!, $listType: MediaType){
	MediaListCollection(userName: $name, type: $listType){
		lists{
			name
			isCustomList
			entries{
				... mediaListEntry
			}
		}
	}
}

fragment mediaListEntry on MediaList{
	mediaId
	status
	progress
	progressVolumes
	repeat
	notes
	startedAt{
		year
		month
		day
	}
	media{
		episodes
		chapters
		volumes
		duration
		nextAiringEpisode{episode}
		format
		title{romaji native english}
	}
	scoreRaw: score(format: POINT_100)
}
`;

const queryActivity = `
query($id: Int!){
	Activity(id: $id){
		... on TextActivity{
			id
			userId
			type
			text
			user{
				id
				name
				avatar{large}
			}
			likes{id}
			replies{
				text(asHtml: true)
				user{name}
				likes{name}
				id
			}
		}
		... on ListActivity {
			id
			userId
			type
			status
			progress
			user{
				id
				name
				avatar{large}
			}
			media{
				coverImage{large color}
				title{romaji native english}
			}
			likes{id}
			replies{
				text(asHtml: true)
				user{name}
				likes{name}
				id
			}
		}
		... on MessageActivity{
			id
			type
			likes{id}
			replies{
				text(asHtml: true)
				user{name}
				likes{name}
				id
			}
		}
	}
}
`;

const queryAuthNotifications = `
query($page: Int,$name: String){
	User(name: $name){unreadNotificationCount}
	Page(page: $page){
		notifications{
			... on AiringNotification{type}
			... on FollowingNotification{type user{name}}
			... on ActivityMessageNotification{type user{name}}
			... on ActivityMentionNotification{type user{name}}
			... on ActivityReplyNotification{type user{name}}
			... on ActivityLikeNotification{type user{name}}
			... on ActivityReplyLikeNotification{type user{name}}
			... on ThreadCommentMentionNotification{type user{name}}
			... on ThreadCommentReplyNotification{type user{name}}
			... on ThreadCommentSubscribedNotification{type user{name}}
			... on ThreadCommentLikeNotification{type user{name}}
			... on ThreadLikeNotification{type user{name}}
			... on ActivityReplySubscribedNotification{type user{name}}
			... on RelatedMediaAdditionNotification{type media{title{userPreferred}}}
			... on MediaDataChangeNotification{type media{title{userPreferred}}}
			... on MediaMergeNotification{type media{title{userPreferred}}}
			... on MediaDeletionNotification{type}
		}
	}
}
`;

const backupQueryManga = `
query($name: String!){
	MediaListCollection(userName: $name, type: MANGA){
		lists{
			name
			isCustomList
			isSplitCompletedList
			entries{
				... mediaListEntry
			}
		}
	}
	User(name: $name){
		name
		id
		mediaListOptions{
			scoreFormat
			rowOrder
			animeList{
				sectionOrder
				splitCompletedSectionByFormat
				customLists
				advancedScoring
				advancedScoringEnabled
			}
			mangaList{
				sectionOrder
				splitCompletedSectionByFormat
				customLists
				advancedScoring
				advancedScoringEnabled
			}
		}
	}
}

fragment mediaListEntry on MediaList{
	mediaId
	status
	progress
	progressVolumes
	repeat
	notes
	priority
	hiddenFromStatusLists
	customLists
	advancedScores
	startedAt{
		year
		month
		day
	}
	completedAt{
		year
		month
		day
	}
	updatedAt
	createdAt
	media{
		idMal
		title{romaji native english}
	}
	score
}`;

const backupQueryAnime = `
query($name: String!){
	MediaListCollection(userName: $name, type: ANIME){
		lists{
			name
			isCustomList
			isSplitCompletedList
			entries{
				... mediaListEntry
			}
		}
	}
	User(name: $name){
		name
		id
		mediaListOptions{
			scoreFormat
			rowOrder
			animeList{
				sectionOrder
				splitCompletedSectionByFormat
				customLists
				advancedScoring
				advancedScoringEnabled
			}
			mangaList{
				sectionOrder
				splitCompletedSectionByFormat
				customLists
				advancedScoring
				advancedScoringEnabled
			}
		}
	}
}

fragment mediaListEntry on MediaList{
	mediaId
	status
	progress
	repeat
	notes
	priority
	hiddenFromStatusLists
	customLists
	advancedScores
	startedAt{
		year
		month
		day
	}
	completedAt{
		year
		month
		day
	}
	updatedAt
	createdAt
	media{
		idMal
		title{romaji native english}
	}
	score
}`

const ANILIST_WEIGHT = 41;//weighting center for the weighted score formula

let APIlimit = 90;
let APIcallsUsed = 0;//this is NOT a reliable way to figure out how many more calls we can use, just a way to set some limit
let APIcallsUsed_shortTerm = 0;
let pending = {};
let APIcounter = setInterval(function(){
	APIcallsUsed = 0;
},60*1000);//reset counter every minute, as our quota grows back
let APIcounter2 = setInterval(function(){
	APIcallsUsed_shortTerm = 0;
},10*1000);//shortTerm

let handleResponse = function(response){
	const limitHeader = response.headers.get("x-ratelimit-limit");
	const remainingHeader = response.headers.get("x-ratelimit-remaining");
	if(limitHeader !== null && remainingHeader !== null){
		APIlimit = Number(limitHeader);
		APIcallsUsed = APIlimit - Number(remainingHeader);
	}
	try{
		return response.json().then(function(json){
			return (response.ok ? json : Promise.reject(json))
		})
	}
	catch(e){
		console.warn(e,response);
		throw e
	}
};
const url = "https://graphql.anilist.co";//Current Anilist API location
let authUrl = "https://anilist.co/api/v2/oauth/authorize?client_id=2751&response_type=token";//2751 = main, 1933 = aniscripts(legacy), 7895 boneless
if(script_type === "Boneless"){
	authUrl = "https://anilist.co/api/v2/oauth/authorize?client_id=7895&response_type=token"
}
if(useScripts.client_id){
	authUrl = "https://anilist.co/api/v2/oauth/authorize?client_id=" + useScripts.client_id + "&response_type=token"
}

if(useScripts.autoLogin && !useScripts.accessToken && !useScripts.loginAttempted){
	useScripts.loginAttempted = true;
	useScripts.save();
	window.location = authUrl
}

if(!window.MutationObserver){//either the older webkit implementation, or just a dummy object that doesn't throw any errors when used.
	window.MutationObserver = window.WebKitMutationObserver || function(){return {observe:function(){},disconnect:function(){}}}
}

let aniCast = {postMessage: function(){}};//dummy object for Safari
if(window.BroadcastChannel){
	aniCast = new BroadcastChannel("aniScripts");
	aniCast.onmessage = function(message){
		if(message.data.type){
			if(message.data.type === "cache"){
				sessionStorage.setItem(message.data.key,message.data.value)
			}
			else if(message.data.type === "cachev2"){
				cache.updateIfDifferent(message.data.mediaData,true)
			}
			else if(message.data.type === "sessionToken"){
				window.al_token = message.data.value
				//to prevent "session expired" messages
				//see "modules/keepAlive.js"
			}
		}
	}
}
else{
	/* Safari is the most common case where BroadcastChannel is not available.
	 * It *should* be available in most other browsers, so if it isn't here's a message to those where it fails
	 * Safari users can't really do anything about it, so there's no need to nag them, hence the window.safari test
	 * If Apple implements it in the future, the code should be updated, but the code doesn't do anything *wrong* then either
	 * it will just not print the warning when BroadcastChannel isn't available
	 */
	if(!window.safari){
		console.warn("BroadcastChannel not available. " + script_type + " will not be able to share cached data between tabs")
	}
}
let aniCastFailure = function(error){
	aniCast = {postMessage: function(){}};//If broadcasting stops working for some reason, default to stop using it.
	console.warn("BroadcastChannel failed",error)
}
//mandatory: query,variables,callback
//optional: cacheKey, and optionally even then, how long the item is fresh in the cache
function generalAPIcall(query,variables,callback,cacheKey,timeFresh,useLocalStorage,overWrite,oldCallback){
	if(APIcallsUsed_shortTerm > 18 || APIcallsUsed > (APIlimit - 2)){
		setTimeout(function(){
			generalAPIcall(query,variables,callback,cacheKey,timeFresh,useLocalStorage,overWrite,oldCallback);
		},1000*2);
		return
	}
	if(typeof query === "object"){
		variables = query.variables;
		callback = query.callback;
		cacheKey = query.cacheKey;
		timeFresh = query.timeFresh;
		useLocalStorage = query.useLocalStorage;
		overWrite = query.overWrite;
		oldCallback = query.oldCallback;
		query = query.query;
	}
	if(cacheKey && ((useLocalStorage && window.localStorage) || (!useLocalStorage && window.sessionStorage))){
		let cacheItem = parseStoredJSON(
			(useLocalStorage ? localStorage.getItem(cacheKey) : sessionStorage.getItem(cacheKey))
		);
		if(cacheItem && typeof cacheItem === "object" && !Array.isArray(cacheItem)){
			if(
				(
					!cacheItem.duration
					|| (NOW() < cacheItem.time + cacheItem.duration)
				) && !overWrite
			){
				callback(cacheItem.data,variables);
				return
			}
			else{
				if(oldCallback){
					oldCallback(cacheItem.data,variables)
				}
				(useLocalStorage ? localStorage.removeItem(cacheKey) : sessionStorage.removeItem(cacheKey))
			}
		}
	}
	let handleData = function(data,errors){
		callback(data,variables,errors);
		// Never cache a failed request: doing so would hide the failure for the
		// full cache duration and make the next attempt return null instead of retrying.
		if(data !== null && data !== undefined && cacheKey && ((useLocalStorage && window.localStorage) || (!useLocalStorage && window.sessionStorage))){
			let saltedHam = JSON.stringify({
				data: data,
				time: NOW(),
				duration: timeFresh
			});
			if(useLocalStorage){
				try{
					localStorage.setItem(cacheKey,saltedHam)
				}
				catch(err){
					console.warn("The " + script_type + " cache failed for the key '" + cacheKey + "'.",err)
				}
			}
			else{
				try{
					sessionStorage.setItem(cacheKey,saltedHam)
				}
				catch(err){
					console.error(script_type + " cache is full. Searching for expired items...");
					let purgeCounter = 0;
					Object.keys(sessionStorage).forEach(key => {
						try{
							let item = JSON.parse(sessionStorage.getItem(key));
							if(item.time && (NOW() - item.time > item.duration)){
								sessionStorage.removeItem(key);
								purgeCounter++;
							}
						}
						catch(err){
							/*there may be non-JSON objects in session storage.
							the best way to check for JSON-ness is the JSON parser, so this needs a try wrapper
							*/
						}
					});
					if(purgeCounter){
						console.log("Purged " + purgeCounter + " expired items")
					}
					else{
						Object.keys(sessionStorage).slice(0,10).forEach(
							key => sessionStorage.removeItem(key)
						);
						console.log("Found no expired items. Deleted some at random to free up space.")
					}
					try{
						sessionStorage.setItem(cacheKey,saltedHam)
					}
					catch(err){
						console.error("The " + script_type + " cache failed for the key '" + cacheKey + "'. ");
						if(saltedHam.length > 50000){
							console.warn("The cache item is possibly too large (approx. " + saltedHam.length + " bytes)")
						}
						else{
							console.warn("Setting cache item failed. Please report or check your localStorage settings.")
						}
					}
				}
				try{
					aniCast.postMessage({type:"cache",key:cacheKey,value:saltedHam});
				}
				catch(e){
					aniCastFailure(e)
				}
			}
		}
	};
	let options = {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			"Accept": "application/json"
		},
		body: JSON.stringify({
			"query": query,
			"variables": variables
		})
	};
	let handleError = function(error){
		if(error.errors && error.errors.some(err => err.status === 404)){//not really an error
			handleData(null,error);
			return
		}
		console.error({error: error,variables: variables});
		handleData(null,error)
	};
	fetch(url,options).then(handleResponse).then(handleData).catch(handleError);
	APIcallsUsed++;
	APIcallsUsed_shortTerm++;
}
/*
rawQueries = [
	{
		query: a graphql query
		variables: variables like a normal API call
		callback: like in a normal API call
		cacheKey: [optional]
		duration: [optional]
	}
	...
]
*/
function deleteCacheItem(key){
	sessionStorage.removeItem(key);
	localStorage.removeItem(key)
}
function queryPacker(rawQueries,possibleCallback){//get a list of query calls, and pack them into one query. The result is then split up again and sent back to each call.
	const sourceQueries = Array.isArray(rawQueries) ? rawQueries : [];
	let queries = sourceQueries.filter(function(query){//filter out those that have data in our local cache
		if(query.cacheKey){
			let cacheItem = parseStoredJSON(sessionStorage.getItem(query.cacheKey));
			if(cacheItem && typeof cacheItem === "object" && !Array.isArray(cacheItem)){
				if(
					!cacheItem.duration
					|| (NOW() < cacheItem.time + cacheItem.duration)
				){
					query.callback(cacheItem.data);
					return false;
				}
				else{
					sessionStorage.removeItem(query.cacheKey);//expired data
				}
			}
		}
		return true
	});
	if(!queries.length){//everything was already cached, so the caller still needs its completion callback
		if(possibleCallback){
			possibleCallback()
		}
		return
	}
	const escapeRegExp = str => String(str).replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
	queries.forEach(function(query){//inline all variables
		query.query = query.query.trim().replace(/^query.*?{/,"").slice(0,-1).trim();
		const enums = ["type"];
		Object.keys(query.variables || {}).forEach(variable => {
			const value = query.variables[variable];
			let replacement;
			if(value === null || value === undefined){
				replacement = "null"
			}
			else if(!enums.includes(variable) && typeof value === "string"){
				//JSON.stringify produces a valid escaped GraphQL string literal.
				replacement = JSON.stringify(value)
			}
			else{
				replacement = String(value)
			}
			//Only replace the whole variable name, so "$id" cannot clobber "$idMal".
			const variablePattern = new RegExp("\\$" + escapeRegExp(variable) + "(?![A-Za-z0-9_])","g");
			query.query = query.query.replace(variablePattern,() => replacement)
		})
	});
	let enumeratedQueries = queries.map(function(query,index){
		query.getFields = [];
		let internalList = [];
		let partial = "";
		let getField = "";
		let collectGetField = true;
		let left = 0;
		Array.from(query.query).forEach(letter => {
			partial += letter;
			if(letter === "{"){
				left++;
				collectGetField = false
			}
			else if(letter === "("){
				collectGetField = false
			}
			else if(letter === "}"){
				left--;
				if(left === 0){
					internalList.push("a" + index + "a" + internalList.length + ":" + partial.trim());
					query.getFields.push(getField.trim());
					partial = "";
					getField = "";
					collectGetField = true
				}
			}
			else if(collectGetField){
				getField += letter
			}
		});
		return internalList.join();
	});
	let mainQuery = `
query{
	${enumeratedQueries.join("\n")}
}
	`;
	let queryUnpacker = function(data){
		const responseData = data && data.data && typeof data.data === "object" ? data.data : null;
		if(!responseData){
			queries.forEach(
				query => query.callback(null)
			)
		}
		else{
			queries.forEach((query,index) => {
				let returnStructure = {data:{}};
				query.getFields.forEach(
					(field,fieldIndex) => returnStructure.data[field] = responseData["a" + index + "a" + fieldIndex]
				);
				query.callback(returnStructure);
				if(query.cacheKey){
					let cacheStrucuture = {
						data: returnStructure
					}
					if(query.duration){
						cacheStrucuture.time = NOW();
						cacheStrucuture.duration = query.duration;
					}
					try{
						sessionStorage.setItem(query.cacheKey,JSON.stringify(cacheStrucuture))
					}
					catch(e){
						// A full session cache must not prevent the remaining callbacks from running.
					}
				}
			});
		}
		if(possibleCallback){
			possibleCallback()
		}
	}
	generalAPIcall(mainQuery,{},queryUnpacker)//send our "superquery" to the regular API handler
}

function accessTokenRetractedInfo(){
	console.warn("Access token retracted.");
	let box = createDisplayBox("width:600px;height:500px;top:100px;left:220px",script_type);
	let title = create("h4",false,"Access token retracted",box);
	let body = create("p",false,`
The authentication access token you gave ${script_type} has been retracted.

This means some modules that require elevated priviledges will not work. Other parts of the script will work fine.

There could be several reasons:
 - Anilist is experiencing heavy trafic, shutting down connected apps to try staying online.
 - It has expired.
 - You clicked "Revoke App" in https://anilist.co/settings/apps
 - The API or the script glitched.

You can try getting a new token by clicking this link:
`,box);
	let link = create("a",false,translate("$terms_signin_link"),box,"font-size: x-large;");
	link.href = authUrl;
	link.style.color = "rgb(var(--color-blue))";
	let note = create("p",false,`
(If you always want to sign in again when this happens, enable "Warn me when I get signed out from ${script_type}" in the settings. That will cause this dialogue to always pop up when the token is missing)
`,box);
}

function authAPIcall(query,variables,callback,cacheKey,timeFresh,useLocalStorage,overWrite,oldCallback){//only use this for queries explicitely requiring auth permissions
	if(!useScripts.accessToken){
		generalAPIcall(query,variables,callback,cacheKey,timeFresh,useLocalStorage,overWrite,oldCallback)
		return
	}
	if(APIcallsUsed_shortTerm > 18 || APIcallsUsed > (APIlimit - 2)){
		setTimeout(function(){
			authAPIcall(query,variables,callback,cacheKey,timeFresh,useLocalStorage,overWrite,oldCallback);
		},1000*2);
		return
	}
	if(typeof query === "object"){
		variables = query.variables;
		callback = query.callback;
		cacheKey = query.cacheKey;
		timeFresh = query.timeFresh;
		useLocalStorage = query.useLocalStorage;
		overWrite = query.overWrite;
		oldCallback = query.oldCallback;
		query = query.query;
	}
	if(cacheKey){
		let cacheItem = parseStoredJSON(
			(useLocalStorage ? localStorage.getItem(cacheKey) : sessionStorage.getItem(cacheKey))
		);
		if(cacheItem && typeof cacheItem === "object" && !Array.isArray(cacheItem)){
			if(
				(
					!cacheItem.duration
					|| (NOW() < cacheItem.time + cacheItem.duration)
				) && !overWrite
			){
				callback(cacheItem.data,variables);
				return
			}
			else{
				if(oldCallback){
					oldCallback(cacheItem.data,variables)
				}
				(useLocalStorage ? localStorage.removeItem(cacheKey) : sessionStorage.removeItem(cacheKey))
			}
		}
	}
	let handleData = function(data,errors){
		callback(data,variables,errors);
		if(data !== null && data !== undefined && cacheKey){
			let saltedHam = JSON.stringify({
				data: data,
				time: NOW(),
				duration: timeFresh
			});
			try{
				if(useLocalStorage){
					localStorage.setItem(cacheKey,saltedHam)
				}
				else{
					sessionStorage.setItem(cacheKey,saltedHam);
					try{
						aniCast.postMessage({type:"cache",key:cacheKey,value:saltedHam})
					}
					catch(e){
						aniCastFailure(e)
					}
				}
			}
			catch(e){
				console.warn("The " + script_type + " cache failed for the key '" + cacheKey + "'.",e)
			}
		}
	};
	let options = {
		method: "POST",
		headers: {
			"Authorization": "Bearer " + useScripts.accessToken,
			"Content-Type": "application/json",
			"Accept": "application/json"
		},
		body: JSON.stringify({
			"query": query,
			"variables": variables
		})
	};
	let handleError = function(error){
		console.error(error);
		if(error.errors){
			if(
				error.errors.some(thing => thing.message === "Invalid token")
			){
				useScripts.accessToken = "";
				useScripts.save();
				accessTokenRetractedInfo();
				return
			}
		}
		if(query.includes("mutation")){
			callback(error.errors)
		}
		else{
			handleData(null,error)
		}
	};
	fetch(url,options).then(handleResponse).then(handleData).catch(handleError);
	APIcallsUsed++;
	APIcallsUsed_shortTerm++;
}
const ANILIST_QUERY_LIMIT = 90;

localforage.config({name: script_type.toLowerCase()});

//begin api v2
const apiCache = localforage.createInstance({name: script_type.toLowerCase(), storeName: "api"});
const apiInFlight = new Map();
let apiResetLimit;
const API_BACKOFF_KEY = "hohApiErrorBackoff";

function getApiBackoffState(){
	const fallback = {count: 0, until: 0};
	try{
		const state = parseStoredJSON(localStorage.getItem(API_BACKOFF_KEY));
		if(!state || typeof state !== "object" || Array.isArray(state)){
			return fallback
		}
		return {
			count: Number.isFinite(state.count) ? state.count : 0,
			until: Number.isFinite(state.until) ? state.until : 0
		}
	}
	catch(e){
		return fallback
	}
}

function recordApiErrorBackoff(){
	if(useScripts.apiErrorPause === false){
		return
	}
	try{
		const state = getApiBackoffState();
		const nextCount = (state.count || 0) + 1;
		let until = 0;
		if(nextCount >= 3){
			const seconds = Math.min(300, 15 * Math.pow(2, nextCount - 3));
			until = NOW() + seconds * 1000
		}
		localStorage.setItem(API_BACKOFF_KEY, JSON.stringify({count: nextCount, until}))
	}
	catch(e){
		// ignore storage errors
	}
}

function resetApiErrorBackoff(){
	try{
		if(localStorage.getItem(API_BACKOFF_KEY)){
			localStorage.removeItem(API_BACKOFF_KEY)
		}
	}
	catch(e){
		// ignore storage errors
	}
}

/** Provides default arguments for an {@link anilistAPI()} request */
class QueryOptions{
	/**
	 * Creates an arguments object
	 * @param {object} [args={}] - Contains the options which will override the default options for the request.
	 */
	constructor(args={}){
		this.variables = {};
		this.cacheKey = null;
		this.duration = null;
		this.overwrite = false;
		this.auth = false;
		this.internal = false;
		Object.assign(this, args);
	}
}

/** Configures options for a network request */
class RequestOptions{
	constructor(query, variables, auth, internal){
		this.method = "POST",
		this.headers = new Headers({
			"Content-Type": "application/json",
			"Accept": "application/json"
		}),
		this.body = JSON.stringify({
			"query": query,
			"variables": variables
		})
		this.isAuth(auth)
		this.isInternal(internal)
	}
	isAuth(auth){
		if(auth === true && useScripts.accessToken){
			this.headers.set("Authorization", "Bearer " + useScripts.accessToken)
		}
	}
	isInternal(internal){
		if(internal === true){
			if(typeof window.al_token === "string" && window.al_token){
				this.headers.set("x-csrf-token", window.al_token)
			}
			this.headers.set("schema", "internal")
		}
	}
}

/**
 * Updates the variables tracking the API request limit
 * @param {Response} res - The Response object from a network request.
 */
function updateLimit(res){
	if(res.headers.has("x-ratelimit-limit")){
		APIlimit = Number(res.headers.get("x-ratelimit-limit"));
	}
	if(res.headers.has("x-ratelimit-remaining")){
		APIcallsUsed = APIlimit - Number(res.headers.get("x-ratelimit-remaining"));
	}
}

/**
 * Checks the API cache for an existing item and returns it if it has not expired
 * @param {string} key - The key to check for in the datastore.
 * @returns {Promise<object>} The cached data if found.
 */
async function checkCache(key){
	const item = await apiCache.getItem(key);
	if(item){
		if(!item.expiresAt || (NOW() < item.expiresAt)){
			return item.data;
		}
		else{
			return apiCache.removeItem(key);
		}
	}
	return;
}

/**
 * Iterates the API cache for expired items and removes them
 * @returns {Promise}
 */
async function flushCache(){
	return apiCache.iterate((item, key) => {
		if(NOW() > item.expiresAt){
			apiCache.removeItem(key);
		}
	})
}

async function writeCacheItem(key, value){
	try{
		return await apiCache.setItem(key, value);
	}
	catch(e){
		if(e.name === "QuotaExceededError"){
			console.error("Persistent storage quota exceeded. Attempting to purge expired items.")
			try{
				return await flushCache();
			}
			catch(flushErr){
				try{
					return await apiCache.clear();//clear all items in the store if flushing fails
				}
				catch(clearErr){
					throw new Error(clearErr)
				}
			}
		}
		else{
			throw new Error(e)
		}
	}
}

/**
 * Saves data to the API cache
 * @param {string} key - The key used to store the data.
 * @param {object} data - The data to store.
 * @param {number} [duration] - The length of time to store in milliseconds.
 * @return {Promise}
 */
async function saveCache(key, data, duration){
	const saltedHam = {
		data: data,
		createdAt: NOW(),
		expiresAt: duration ? NOW() + duration : undefined
	};
	return writeCacheItem(key, saltedHam);
}

/**
 * Updates data in the API cache
 * @param {string} key - The existing key to store updated data.
 * @param {object} newData - The new data to overwrite the existing data.
 * @returns {Promise}
 */
async function updateCache(key, newData){
	const data = await apiCache.getItem(key);
	if(data){
		Object.assign(data, {
			data: newData,
			updatedAt: NOW()
		});
		return writeCacheItem(key, data);
	}
	else{
		throw new Error(`Key ${key} does not exist in cache.`)
	}
}

/**
 * Constructs and sends a request to the AniList GraphQL API
 * @param {string} query - A GraphQL query string.
 * @param {object} [queryArgs] - An object containing request parameters. (e.g. GraphQL variables)
 * @param {object} [queryArgs.variables] - GraphQL variables.
 * @param {string} [queryArgs.cacheKey] - A key used to cache API data.
 * @param {number} [queryArgs.duration] - How long data should remain cached (in milliseconds.)
 * @param {boolean} [queryArgs.overwrite] - Ignore cached data when making a request.
 * @param {boolean} [queryArgs.auth] - Make an authenticated request as the current user.
 * @param {boolean} [queryArgs.internal] - Make an internal request. Only uses the internal schema.
 * @returns {Promise<object>} Response data from the API or cached data.
 */
async function anilistAPI(query, queryArgs){
	if(!query){
		throw new Error("No query provided")
	}
	let apiUrl = url;
	const args = new QueryOptions(queryArgs);
	const options = new RequestOptions(query, args.variables, args.auth, args.internal);
	if(args.cacheKey && !args.overwrite){
		try{
			const cache = await checkCache(args.cacheKey);
			if(cache){
				return cache;
			}
		}
		catch(err){
			console.warn("Could not read API cache item.", err);
		}
	}
	if(apiResetLimit){
		if(NOW() < apiResetLimit*1000){
			return {
				"data": null,
				"errors": [{"message": "Too Many Requests.","status": 429}]
			};
		}
		apiResetLimit = undefined;
	}
	if(useScripts.apiErrorPause !== false){
		const backoff = getApiBackoffState();
		if(backoff.until && NOW() < backoff.until){
			return {
				"data": null,
				"errors": [{"message": "AniList API requests temporarily paused after repeated errors.","status": 503}]
			};
		}
	}
	if(args.internal === true){
		apiUrl = "https://anilist.co/graphql";
	}
	const inFlightKey = (args.cacheKey && !args.overwrite)
		? args.cacheKey + "|" + (args.auth ? "1" : "0") + "|" + (args.internal ? "1" : "0")
		: null;
	if(inFlightKey && apiInFlight.has(inFlightKey)){
		return apiInFlight.get(inFlightKey);
	}
	const executeRequest = async function(){
		try{
			const res = await fetch(apiUrl, options);
			if(args.internal !== true){
				updateLimit(res);
			}
			const data = await res.json();
			if(res.ok){
				resetApiErrorBackoff();
				const hasErrors = data && Array.isArray(data.errors) && data.errors.length > 0;
				if(args.cacheKey && data && !hasErrors){
					saveCache(args.cacheKey, data, args.duration)
						.catch(err => console.warn("Could not save API cache item.",err));
				}
			}
			else{
				if(data.errors){
					if(data.errors.some(thing => thing.message === "Invalid token")){//status 400
						useScripts.accessToken = "";
						useScripts.save();
						accessTokenRetractedInfo()
					}
				}
				if(res.status === 429){
					if(res.headers.has("retry-after")){
						console.warn(`Exceeded AniList API request limit. Limit resets in ${res.headers.get("retry-after")} seconds.`)
					}
					if(res.headers.has("x-ratelimit-reset")){
						apiResetLimit = res.headers.get("x-ratelimit-reset");
					}
					else{
						apiResetLimit = (NOW()+60*1000)/1000;
						console.error("Exceeded AniList API burst limit.")
					}
				}
				else if(res.status >= 500){
					recordApiErrorBackoff();
					console.error(`AniList API returned ${res.status} ${res.statusText}`)
				}
				else if(res.status !== 404){
					console.error(`AniList API returned ${res.status} ${res.statusText}`)
				}
			}
			return data;
		}
		catch(e){
			console.error(e)
			if(e.message === "NetworkError when attempting to fetch resource."){//assume burst limit has been reached
				apiResetLimit = (NOW()+60*1000)/1000;
			}
			else{
				recordApiErrorBackoff();
			}
			return {
				"data": null,
				"errors": [{"message": e,"status": null}]
			};
		}
		finally{
			if(inFlightKey){
				apiInFlight.delete(inFlightKey);
			}
		}
	};
	const requestPromise = executeRequest();
	if(inFlightKey){
		apiInFlight.set(inFlightKey, requestPromise);
	}
	return requestPromise;
}

/** Runs an API cache checkup weekly */
const cacheCheckup = () => {
	const nextCheck = NOW()+7*24*60*60*1000;
	try{
		const check = Number(localStorage.getItem("db-check"));
		if(!Number.isFinite(check) || check <= 0 || NOW() > check){
			localStorage.setItem("db-check", nextCheck);
			flushCache().catch(() => {
				// A failed cleanup should never break startup.
			});
		}
	}
	catch(e){
		// localStorage may be unavailable; caching simply stays best-effort.
	}
};
cacheCheckup()
//end api v2
//end "graphql.js"
