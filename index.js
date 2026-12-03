const { appendFileSync } = require( 'node:fs' );

const queueUrlRegex = /^https:\/\/sqs\.(?<region>[a-z0-9-]+).amazonaws\.com\/(?<account>\d+)\/(?<name>.+)$/;

try {
	const queueUrl = process.env[ 'INPUT_SQS-QUEUE-URL' ]?.trim();
	if( !queueUrl ) {
		throw new Error( 'Input \'sqs-queue-url\' not set.' );
	}

	const match = queueUrlRegex.exec( queueUrl );
	if( !match ) {
		throw new Error( `Invalid 'sqs-queue-url' input provided: ${queueUrl}` );
	}

	const { account, region, name } = match.groups;
	appendFileSync( process.env.GITHUB_OUTPUT, `aws-account-id=${account}\naws-region=${region}\nsqs-queue-name=${name}\n` );

} catch( error ) {
	const message = error.message.replaceAll( '%', '%25' ).replaceAll( '\r', '%0D' ).replaceAll( '\n', '%0A' );
	console.error( `::error::${message}` );
	process.exitCode = 1;
}
