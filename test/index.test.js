const assert = require( 'node:assert/strict' );
const { spawnSync } = require( 'node:child_process' );
const { mkdtempSync, readFileSync, rmSync, writeFileSync } = require( 'node:fs' );
const { tmpdir } = require( 'node:os' );
const { join } = require( 'node:path' );
const { test } = require( 'node:test' );

function runAction( context, input ) {
	const directory = mkdtempSync( join( tmpdir(), 'sqs-action-' ) );
	context.after( () => rmSync( directory, { recursive: true, force: true } ) );
	const outputFile = join( directory, 'output' );
	writeFileSync( outputFile, '' );
	const result = spawnSync( process.execPath, [ require.resolve( '../index.js' ) ], {
		cwd: directory,
		env: { ...process.env, 'INPUT_SQS-QUEUE-URL': input, GITHUB_OUTPUT: outputFile },
		encoding: 'utf8'
	} );
	return { ...result, output: readFileSync( outputFile, 'utf8' ) };
}

test( 'writes the account, region, and queue name to GITHUB_OUTPUT', context => {
	const result = runAction( context, ' https://sqs.us-west-2.amazonaws.com/000000000123/orders.fifo ' );
	assert.equal( result.status, 0, result.stderr );
	assert.equal( result.output, 'aws-account-id=000000000123\naws-region=us-west-2\nsqs-queue-name=orders.fifo\n' );
} );

for( const [ input, expectedError ] of [
	[ '', "Input 'sqs-queue-url' not set." ],
	[ 'invalid\nurl', "Invalid 'sqs-queue-url' input provided: invalid%0Aurl" ]
] ) {
	test( `fails without writing outputs: ${expectedError}`, context => {
		const result = runAction( context, input );
		assert.equal( result.status, 1 );
		assert.equal( result.stderr.trimEnd(), `::error::${expectedError}` );
		assert.equal( result.output, '' );
	} );
}