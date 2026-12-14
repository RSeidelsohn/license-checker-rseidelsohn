import path from 'node:path';
import chalk from 'chalk';
import cloneDeep from 'lodash.clonedeep';
import { asCSV } from './csv.js';
import { filterAttributes } from './filter-attributes.js';
import { asMarkDown, asPlainVertical, asSummary, asTree } from './renderers.js';

// Let the CLI format the copies while runLicenseCheck returns the original data.
export const onLicenseFilesCopied = Symbol('onLicenseFilesCopied');

export function shouldColorizeOutput(args) {
	return args.color && !args.out && !args.files && !(args.csv || args.json || args.markdown || args.plainVertical);
}

export function colorizeOutput(json) {
	Object.keys(json).forEach(key => {
		const index = key.lastIndexOf('@');
		const colorizedKey =
			chalk.white.bgHex('#2F4F4F')(key.slice(0, index)) +
			chalk.dim('@') +
			chalk.white.bgHex('#008000')(key.slice(index + 1));
		if (colorizedKey === key) {
			return;
		}

		json[colorizedKey] = json[key];

		delete json[key];
	});
}

function filterJson(limitAttributes, json) {
	let filteredJson = json;

	if (limitAttributes) {
		filteredJson = {};
		const attributes = limitAttributes.split(',').map(attribute => attribute.trim());

		Object.keys(json).forEach(dependency => {
			filteredJson[dependency] = filterAttributes(attributes, json[dependency]);
		});
	}

	return filteredJson;
}

export function getFormattedOutput(modulesWithVersions, args, copiedFiles = new Map()) {
	let filteredJson = filterJson(args.limitAttributes, modulesWithVersions);
	const jsonCopy = cloneDeep(filteredJson);
	filteredJson = null;
	const reportDir = args.out ? path.dirname(args.out) : process.cwd();
	for (const [moduleName, copyPath] of copiedFiles) {
		if (jsonCopy[moduleName]?.licenseFile) {
			jsonCopy[moduleName].licenseFile = args.relativeLicensePath ? path.relative(reportDir, copyPath) : copyPath;
		}
	}

	if (args.json) {
		return `${JSON.stringify(jsonCopy, null, 4)}\n`;
	}

	if (args.csv) {
		return asCSV(jsonCopy, args.customFormat, args.csvComponentPrefix);
	}

	if (args.markdown) {
		return `${asMarkDown(jsonCopy, args.customFormat)}\n`;
	}

	if (args.summary) {
		return asSummary(jsonCopy);
	}

	if (args.plainVertical || args.angluarCli) {
		const licenseDir = args.files && args.relativeLicensePath && args.out ? path.dirname(args.out) : undefined;
		return asPlainVertical(jsonCopy, licenseDir);
	}

	return asTree(jsonCopy);
}
