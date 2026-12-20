void (function(){
	const MAX_RETRIES = 3;
	const MAX_BANNER_ATTEMPTS = 150;
	let activeRunId = 0;
	let activeUserKey = null;
	let activeData = null;
	let bannerObserver = null;
	let retryTimer = null;
	let waitTimer = null;
	let pendingObserverCheck = false;

	const getCurrentUserKey = function(){
		const match = location.pathname.match(/^\/user\/([^/]+)/);
		return match ? decodeURIComponent(match[1]).toLowerCase() : null
	};

	const clearTimers = function(){
		if(retryTimer !== null){
			clearTimeout(retryTimer);
			retryTimer = null
		}
		if(waitTimer !== null){
			clearTimeout(waitTimer);
			waitTimer = null
		}
	};

	const disconnectObserver = function(){
		if(bannerObserver){
			bannerObserver.disconnect();
			bannerObserver = null
		}
		pendingObserverCheck = false
	};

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

	const formatCount = function(res){
		if(
			res
			&& !res.errors
			&& res.data
			&& res.data.Page
			&& res.data.Page.pageInfo
		){
			return res.data.Page.pageInfo.total
		}
		if(isTransientError(res)){
			return null
		}
		return "65536+"
	};

	const bannerMatchesUser = function(bannerContent, expectedKeys){
		if(!bannerContent){
			return false
		}
		const nameEl = bannerContent.querySelector("h1.name");
		if(!nameEl){
			return false
		}
		const renderedName = nameEl.textContent.trim().toLowerCase();
		return Boolean(renderedName && expectedKeys.includes(renderedName))
	};

	const selectSocialTab = function(userKey, tabIndex, attempts){
		const pathMatch = location.pathname.match(/^\/user\/([^/]+)(\/social)?/);
		if(!pathMatch || decodeURIComponent(pathMatch[1]).toLowerCase() !== userKey){
			return
		}
		if(pathMatch[2]){
			const filterGroup = document.querySelector(".user-social .filter-group");
			if(filterGroup && filterGroup.children[tabIndex]){
				filterGroup.children[tabIndex].click();
				return
			}
		}
		else if(attempts > 5){
			return
		}
		if(attempts < 25){
			setTimeout(() => {
				selectSocialTab(userKey, tabIndex, attempts + 1)
			},100)
		}
	};

	const bindFollowButton = function(bannerContent){
		const followBtn = bannerContent.querySelector(".actions .nav-btn");
		if(!followBtn || followBtn.dataset.hohFollowBound){
			return
		}
		followBtn.dataset.hohFollowBound = "true";
		followBtn.addEventListener("click",() => {
			const beforeText = followBtn.textContent.trim().toLowerCase();
			let delta = 0;
			if(beforeText === "follow"){
				delta = 1
			}
			else if(beforeText === "following" || beforeText === "unfollow"){
				delta = -1
			}
			if(!delta){
				return
			}
			const activeContainer = bannerContent.querySelector(".hohProfileFollow");
			const clickedUserKey = activeContainer ? activeContainer.dataset.user : null;
			if(!clickedUserKey){
				return
			}
			const observer = new MutationObserver(() => {
				const afterText = followBtn.textContent.trim().toLowerCase();
				const toggled = (delta === 1 && (afterText === "following" || afterText === "unfollow"))
					|| (delta === -1 && afterText === "follow");
				if(toggled){
					observer.disconnect();
					const currentContainer = document.querySelector(".user .banner-content .hohProfileFollow");
					if(currentContainer && currentContainer.dataset.user === clickedUserKey){
						const countEl = currentContainer.querySelector(".hohFollowersNumber");
						if(countEl && /^\d+$/.test(countEl.textContent.trim())){
							const nextCount = Math.max(0,parseInt(countEl.textContent.trim(),10) + delta);
							countEl.textContent = nextCount;
							if(activeData && activeData.userKey === clickedUserKey && activeData.followersCount !== null && /^\d+$/.test(String(activeData.followersCount))){
								activeData.followersCount = nextCount
							}
						}
					}
					checkCache("hohIDlookup" + clickedUserKey).then(cachedUser => {
						if(cachedUser && cachedUser.data && cachedUser.data.User){
							apiCache.removeItem("hohFollowersCount" + cachedUser.data.User.id)
						}
					}).catch(() => {
						// ignore cache lookup errors
					});
					if(whoAmIid){
						apiCache.removeItem("hohFollowingCount" + whoAmIid)
					}
				}
			});
			observer.observe(followBtn,{childList: true, characterData: true, subtree: true});
			setTimeout(() => {
				observer.disconnect()
			},5000)
		})
	};

	const renderIntoBanner = function(bannerContent, data){
		if(!bannerMatchesUser(bannerContent, data.expectedKeys)){
			return false
		}
		if(data.followersCount === null && data.followingCount === null){
			return false
		}
		const existing = bannerContent.querySelector(".hohProfileFollow");
		if(existing){
			if(existing.dataset.user === data.userKey){
				const curFollowing = existing.querySelector(".hohFollowingNumber");
				const curFollowers = existing.querySelector(".hohFollowersNumber");
				const followingSame = (data.followingCount === null && !curFollowing)
					|| (data.followingCount !== null && curFollowing && curFollowing.textContent === String(data.followingCount));
				const followersSame = (data.followersCount === null && !curFollowers)
					|| (data.followersCount !== null && curFollowers && curFollowers.textContent === String(data.followersCount));
				if(followingSame && followersSame){
					bindFollowButton(bannerContent);
					return true
				}
			}
			existing.remove()
		}

		const container = create("div","hohProfileFollow");
		container.dataset.user = data.userKey;

		const socialPath = "/user/" + encodeURIComponent(data.canonicalName) + "/social";

		const createCounterItem = function(count,label,tabIndex,extraClass){
			if(count === null){
				return null
			}
			const link = create("a","hohFollowItem",false,container);
			link.href = socialPath;
			create("span",["hohFollowNumber",extraClass],count,link);
			create("span","hohFollowLabel",label,link);
			link.onclick = function(event){
				if(event.ctrlKey || event.metaKey || event.shiftKey){
					return
				}
				if(/^\/user\/[^/]+\/social/.test(location.pathname)){
					selectSocialTab(data.userKey,tabIndex,0);
					return false
				}
				try{
					document.getElementById("app").__vue__._router.push({path: socialPath});
					selectSocialTab(data.userKey,tabIndex,0);
					return false
				}
				catch(e){
					console.warn("vue routes are outdated!")
				}
			};
			return link
		};

		createCounterItem(data.followingCount,translate("$filter_following"),1,"hohFollowingNumber");
		createCounterItem(data.followersCount,translate("$profile_followers"),2,"hohFollowersNumber");

		bannerContent.appendChild(container);
		bindFollowButton(bannerContent);
		return true
	};

	const ensureObserver = function(runId){
		disconnectObserver();
		const root = document.getElementById("app") || document.body;
		if(!root){
			return
		}
		const observer = new MutationObserver(() => {
			if(pendingObserverCheck){
				return
			}
			pendingObserverCheck = true;
			setTimeout(() => {
				if(runId !== activeRunId){
					return
				}
				pendingObserverCheck = false;
				if(!activeData || getCurrentUserKey() !== activeData.userKey){
					disconnectObserver();
					return
				}
				const bannerContent = document.querySelector(".user .banner-content");
				if(!bannerContent || !bannerMatchesUser(bannerContent, activeData.expectedKeys)){
					return
				}
				const existing = bannerContent.querySelector(".hohProfileFollow");
				if(!existing || existing.dataset.user !== activeData.userKey){
					renderIntoBanner(bannerContent, activeData)
				}
			},100)
		});
		bannerObserver = observer;
		observer.observe(root,{childList: true, subtree: true})
	};

	const waitForMatchingBanner = function(runId, expectedKeys, attempts){
		if(runId !== activeRunId || getCurrentUserKey() !== expectedKeys[0]){
			return
		}
		const bannerContent = document.querySelector(".user .banner-content");
		if(bannerContent && bannerMatchesUser(bannerContent, expectedKeys) && activeData){
			renderIntoBanner(bannerContent, activeData);
			return
		}
		if(attempts >= MAX_BANNER_ATTEMPTS){
			return
		}
		waitTimer = setTimeout(() => {
			waitTimer = null;
			waitForMatchingBanner(runId, expectedKeys, attempts + 1)
		},200)
	};

	const getRetryDelay = function(attempt){
		if(typeof apiResetLimit !== "undefined" && apiResetLimit && apiResetLimit * 1000 > NOW()){
			return Math.min(Math.max(apiResetLimit * 1000 - NOW() + 500, 1000), 65000)
		}
		return Math.min(15000, 2000 * (attempt + 1))
	};

	const loadProfileFollowCount = async function(runId, userName, userKey, attempt){
		const scheduleRetry = function(){
			if(runId !== activeRunId || attempt >= MAX_RETRIES || getCurrentUserKey() !== userKey){
				return
			}
			if(retryTimer !== null){
				return
			}
			retryTimer = setTimeout(() => {
				retryTimer = null;
				if(runId !== activeRunId || getCurrentUserKey() !== userKey){
					return
				}
				loadProfileFollowCount(runId, userName, userKey, attempt + 1)
			}, getRetryDelay(attempt))
		};

		const userData = await anilistAPI("query($name:String){User(name:$name){id name}}", {
			variables: {name: userName},
			cacheKey: "hohIDlookup" + userKey,
			duration: 5*60*1000,
			auth: true
		});
		if(runId !== activeRunId || getCurrentUserKey() !== userKey){
			return
		}
		if(!userData || userData.errors || !userData.data || !userData.data.User){
			if(isTransientError(userData)){
				scheduleRetry()
			}
			return
		}

		const userId = userData.data.User.id;
		const canonicalName = userData.data.User.name || userName;
		const canonicalKey = canonicalName.toLowerCase();
		const expectedKeys = canonicalKey === userKey ? [userKey] : [userKey, canonicalKey];
		const followerCacheKey = "hohFollowersCount" + userId;
		const followingCacheKey = "hohFollowingCount" + userId;

		//these two must be separate calls, because they are allowed to fail individually (too many followers)
		const [followerData, followingData] = await Promise.all([
			anilistAPI("query($id:Int!){Page(perPage:1){pageInfo{total} followers(userId:$id){id}}}", {
				variables: {id: userId},
				cacheKey: followerCacheKey,
				duration: 5*60*1000,
				auth: true
			}),
			anilistAPI("query($id:Int!){Page(perPage:1){pageInfo{total} following(userId:$id){id}}}", {
				variables: {id: userId},
				cacheKey: followingCacheKey,
				duration: 5*60*1000,
				auth: true
			})
		]);

		if(runId !== activeRunId || getCurrentUserKey() !== userKey){
			return
		}

		const followersCount = formatCount(followerData);
		const followingCount = formatCount(followingData);

		if(followersCount === null || followingCount === null){
			scheduleRetry()
		}
		if(followersCount === null && followingCount === null){
			return
		}

		activeData = {
			userKey: userKey,
			userId: userId,
			canonicalName: canonicalName,
			expectedKeys: expectedKeys,
			followersCount: followersCount,
			followingCount: followingCount
		};

		ensureObserver(runId);
		waitForMatchingBanner(runId, expectedKeys, 0)
	};

	exportModule({
		id: "profileFollowCount",
		description: "$profileFollowCount_description",
		extendedDescription: "$profileFollowCount_extendedDescription",
		isDefault: true,
		categories: ["Profiles"],
		isNew: true,
		visible: true,
		urlMatch: function(url){
			return /^https:\/\/anilist\.co\/user\/[^/]+/.test(url)
		},
		code: async function(){
			const userMatch = location.pathname.match(/^\/user\/([^/]+)/);
			if(!userMatch){
				return
			}
			const userName = decodeURIComponent(userMatch[1]);
			const userKey = userName.toLowerCase();

			const existing = document.querySelector(".user .banner-content .hohProfileFollow");
			if(existing && existing.dataset.user !== userKey){
				existing.remove()
			}

			// Same profile tab navigation: re-attach if Vue replaced the banner, and avoid refetching complete data
			if(
				activeUserKey === userKey
				&& activeData
				&& activeData.userKey === userKey
			){
				const bannerContent = document.querySelector(".user .banner-content");
				if(bannerContent && bannerMatchesUser(bannerContent, activeData.expectedKeys)){
					renderIntoBanner(bannerContent, activeData)
				}
				if(!bannerObserver){
					ensureObserver(activeRunId)
				}
				if(activeData.followersCount !== null && activeData.followingCount !== null){
					return
				}
				if(retryTimer !== null){
					return
				}
			}

			clearTimers();
			disconnectObserver();
			activeRunId++;
			activeUserKey = userKey;
			activeData = null;

			await loadProfileFollowCount(activeRunId, userName, userKey, 0)
		},
		css: `
.user .banner-content .hohProfileFollow{
	display: flex;
	align-items: center;
	flex-shrink: 0;
	height: 35px;
	margin-bottom: 16px;
	margin-left: 12px;
	padding: 0 12px;
	border-radius: 3px;
	background: rgba(var(--color-overlay), 0.7);
	color: rgb(var(--color-text-bright));
	font-size: 1.3rem;
	white-space: nowrap;
	z-index: 1;
}
.user .banner-content .name-wrapper + .hohProfileFollow{
	margin-left: auto;
}
.user .banner-content .hohProfileFollow .hohFollowItem{
	display: inline-flex;
	align-items: baseline;
	color: inherit;
	text-decoration: none;
	cursor: pointer;
}
.user .banner-content .hohProfileFollow .hohFollowItem + .hohFollowItem{
	margin-left: 12px;
}
.user .banner-content .hohProfileFollow .hohFollowItem:hover .hohFollowNumber,
.user .banner-content .hohProfileFollow .hohFollowItem:hover .hohFollowLabel{
	color: rgb(var(--color-blue));
}
.user .banner-content .hohProfileFollow .hohFollowNumber{
	font-weight: 700;
	margin-right: 4px;
}
.user .banner-content .hohProfileFollow .hohFollowLabel{
	font-weight: 500;
	opacity: 0.85;
}
@media (max-width: 1040px){
	.user .banner-content{
		position: relative;
	}
	.user .banner-content .hohProfileFollow{
		position: absolute;
		top: 12px;
		right: 0;
		height: auto;
		margin: 0;
		padding: 5px 10px;
		font-size: 1.2rem;
	}
}
`
	})
})();
