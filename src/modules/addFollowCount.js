async function addFollowCount(){
	let URLstuff = location.pathname.match(/^\/user\/([^/]+)\/social/);
	if(!URLstuff){
		return
	}
	const userName = decodeURIComponent(URLstuff[1]);
	const userKey = userName.toLowerCase();
	const isTransientError = function(res){
		if(!res){
			return true
		}
		return Boolean(
			Array.isArray(res.errors)
			&& res.errors.some(err => (
				err.status === 429
				|| err.status === 503
				|| err.status === null
				|| (typeof err.status === "number" && err.status >= 500)
			))
		)
	};
	const userData = await anilistAPI("query($name:String){User(name:$name){id name}}", {
		variables: {name: userName},
		cacheKey: "hohIDlookup" + userKey,
		duration: 5*60*1000,
		auth: true
	});
	if(!userData || userData.errors || !userData.data || !userData.data.User){
		return
	}
	const userId = userData.data.User.id;
	const waitForFilterGroup = function(attempts){
		const currentMatch = location.pathname.match(/^\/user\/([^/]+)\/social/);
		if(!currentMatch || decodeURIComponent(currentMatch[1]).toLowerCase() !== userKey){
			return Promise.resolve(null)
		}
		const target = document.querySelector(".user-social .filter-group");
		if(target){
			return Promise.resolve(target)
		}
		if(attempts >= 25){
			return Promise.resolve(null)
		}
		return new Promise(resolve => {
			setTimeout(() => {
				resolve(waitForFilterGroup(attempts + 1))
			},200)
		})
	};
	//these two must be separate calls, because they are allowed to fail individually (too many followers)
	const [followerData, followingData, target] = await Promise.all([
		anilistAPI("query($id:Int!){Page(perPage:1){pageInfo{total} followers(userId:$id){id}}}", {
			variables: {id: userId},
			cacheKey: "hohFollowersCount" + userId,
			duration: 5*60*1000,
			auth: true
		}),
		anilistAPI("query($id:Int!){Page(perPage:1){pageInfo{total} following(userId:$id){id}}}", {
			variables: {id: userId},
			cacheKey: "hohFollowingCount" + userId,
			duration: 5*60*1000,
			auth: true
		}),
		waitForFilterGroup(0)
	]);
	const currentMatch = location.pathname.match(/^\/user\/([^/]+)\/social/);
	if(!target || !currentMatch || decodeURIComponent(currentMatch[1]).toLowerCase() !== userKey){
		return
	}
	const insertCount = function(data, id, pos){
		if(!target.children[pos]){
			return
		}
		if(isTransientError(data)){
			return
		}
		target.style.position = "relative";
		let followCount = "65536+";
		if(data && !data.errors && data.data && data.data.Page && data.data.Page.pageInfo){
			followCount = data.data.Page.pageInfo.total
		}
		const existing = document.getElementById(id);
		if(existing){
			if(existing.parentNode === target.children[pos]){
				existing.textContent = followCount;
				return
			}
			existing.remove()
		}
		const span = create("span","hohCount",followCount,target.children[pos]);
		span.id = id
	};
	insertCount(followerData, "hohFollowersCount", 2);
	insertCount(followingData, "hohFollowingCount", 1);
	return
}
