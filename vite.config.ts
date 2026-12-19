import { defineConfig } from "vite";

export default defineConfig({
	build: {
		target: "es2022",
		rolldownOptions: {
			output: {
				codeSplitting: {
					groups: [
						{ name: "three-core", test: /three\/build\/three\.core\.js$/ },
						{ name: "webgl", test: /three\/build\/three\.module\.js$/ },
						{
							name: "codecs",
							test: /node_modules\/(meshoptimizer|three\/examples\/jsm\/(libs|loaders))\//,
						},
					],
				},
			},
		},
	},
});
