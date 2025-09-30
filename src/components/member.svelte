<script lang="ts">
	import { register } from 'swiper/element/bundle';
	import type { SwiperContainer } from 'swiper/element';
	import 'swiper/element/css/effect-coverflow';
	register();

	const spaceBetween = 20;

	const onProgress = (e: CustomEvent<[SwiperContainer, number]>) => {
		const [swiper, progress] = e.detail;
		console.log(progress);
	};

	const onSlideChange = (_e: CustomEvent) => {
		console.log('slide changed');
	};
</script>

<swiper-container
	slides-per-view={3}
	space-between={spaceBetween}
	centered-slides={true}
	pagination={{
		hideOnClick: true
	}}
	effect={'coverflow'}
	coverflow-effect-rotate="0"
	coverflow-effect-stretch="80"
	coverflow-effect-depth="350"
	coverflow-effect-modifier="1"
	coverflow-effect-slide-shadows="true"
	breakpoints={{
		768: {
			slidesPerView: 3
		}
	}}
	on:swiperprogress={onProgress}
	on:swiperslidechange={onSlideChange}
>
	<swiper-slide><div class="bg h-96 w-full bg-amber-200"></div></swiper-slide>
	<swiper-slide><div class="bg h-96 w-96 bg-amber-50"></div></swiper-slide>
	<swiper-slide><div class="bg h-96 w-96 bg-amber-50"></div></swiper-slide>
	<swiper-slide><div class="bg h-96 w-96 bg-amber-50"></div></swiper-slide>
	<swiper-slide><div class="bg h-96 w-96 bg-amber-50"></div></swiper-slide>
</swiper-container>

<style>
	@import 'swiper/element/css/effect-coverflow';
</style>
