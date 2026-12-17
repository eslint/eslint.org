(function () {
	// don't run the animation on browsers without CSS var support
	if (!(window.CSS && CSS.supports("color", "var(--fake-var)"))) {
		return;
	}

	// motion check, hooray for accessible animation
	const animationIsOk = window.matchMedia(
		"(prefers-reduced-motion: no-preference)",
	).matches;

	if (!animationIsOk) {
		return;
	}

	gsap.registerPlugin(Flip);

	const media = window.matchMedia("(min-width: 600px)");
	const words = document.querySelectorAll(".anim__word");
	const text = document.querySelector(".anim__text");
	let speed;
	let state;

	// speed for 'mask' adjusted for different screen sizes.
	if (media.matches) {
		speed = 800;
	} else {
		speed = 500;
	}

	//   initial visual state
	gsap.set(".anim", {
		autoAlpha: 1,
	});
	gsap.set(".anim__dropdown", {
		autoAlpha: 1,
	});
	gsap.set(".anim__dropdown-img", {
		opacity: 0,
		yPercent: -10,
	});
	text.innerText = ANIMATION_WRONG_WORD;

	//  GSAP timeline
	let tl = gsap.timeline({ delay: 0.3 });

	words.forEach(word => {
		tl.to(word, {
			"--scale": 0,
			ease: "none",
			//   duration based on word length for consistency
			duration: word.clientWidth / speed,
		});
	});

	tl.to(
		".anim__text",
		{
			"--squiggle-opacity": 1,
			duration: 0.3,
		},
		"+=0.3",
	)
		.to(".anim__dropdown-img", {
			opacity: 1,
			yPercent: 0,
			onComplete: () => {
				//   create a curve in the movement
				gsap.from(".anim__cursor--start", {
					rotate: -90,
					transformOrigin: "-200px -600px",
					duration: 1.3,
					delay: 0.2,
				});
				//   use Flip to grab state and ensure cursor always comes from top right of screen no matter the screen size
				state = Flip.getState(".anim__cursorCont");
				Flip.fit(".anim__cursorCont", ".anim__cursor--end", {
					duration: 1.3,
					delay: 0.2,
					ease: "back.out",
				});
			},
		})
		.to(
			".anim__text",
			{
				"--squiggle-opacity": 1,
				duration: 0.3,
			},
			"+=0.3",
		)
		.to(
			".anim__cursor--start",
			{
				backgroundColor: "#fff",
				opacity: 0.9,
				duration: 0.2,
				scale: 0.92,
			},
			"+=1.2",
		)
		.to(".anim__cursor--start", {
			backgroundColor: "#d7d7d7",
			opacity: 0.6,
			scale: 1,
			duration: 0.1,
		})
		.to(
			".anim__dropdown-img",
			{
				opacity: 0,
				yPercent: 10,
				onStart: () => {
					Flip.fit(".anim__cursorCont", state, {
						duration: 0.4,
						ease: "sine.out",
						delay: 0.5,
					});
					gsap.to(".anim__cursor--start", {
						xPercent: -400,
						duration: 0.4,
						delay: 0.5,
						opacity: 0,
					});
				},
			},
			"<",
		)
		.to(
			".anim__text",
			{
				"--squiggle-opacity": 0,
			},
			"<",
		)
		.to(
			".anim__problems",
			{
				"--scale": 1,
				ease: "sine.out",
				onComplete: () => {
					text.innerText = ANIMATION_CORRECT_WORD;
				},
			},
			"<+=0.1",
		)
		.to(
			".anim__problems",
			{
				"--scale": 0,
				ease: "power1.out",
			},
			"+=0.25",
		);

	const language = document.querySelector(".anim__language");

	if (language) {
		const languageText = language.querySelector(".anim__language-text");
		const start = tl.duration();

		["CSS", "JSON", "Markdown", "HTML", "Bash", "Docker", ""].forEach(
			(nextLanguage, index) => {
				const changeTime = start + (index + 1) * 1.5;

				tl.to(
					languageText,
					{
						opacity: 0,
						yPercent: -25,
						duration: 0.25,
						onStart: () => {
							gsap.set(language, { width: language.offsetWidth });
						},
					},
					changeTime - 0.25,
				).call(
					() => {
						languageText.textContent = nextLanguage;
						gsap.to(language, {
							width: languageText.offsetWidth,
							duration: 0.3,
							ease: "power2.inOut",
							onComplete: () => {
								if (!nextLanguage) {
									gsap.set(language, { display: "none" });
								}
							},
						});

						if (nextLanguage) {
							gsap.fromTo(
								languageText,
								{ opacity: 0, yPercent: 25 },
								{
									opacity: 1,
									yPercent: 0,
									duration: 0.3,
									ease: "power2.out",
								},
							);
						}
					},
					null,
					changeTime,
				);
			},
		);
	}

	document.addEventListener("DOMContentLoaded", function () {
		const dropImg = document.querySelectorAll(".anim__dropdown-img");
		const winWidth = window.innerWidth;

		dropImg.forEach(function (img) {
			var rect = img.getBoundingClientRect();

			if (winWidth < rect.right) {
				img.style.float = "right";
			} else {
				img.style.float = "none";
			}
		});
	});
})();
