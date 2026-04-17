require('dotenv').config();
const multer = require('multer');
const { Pool } = require('pg');

const express = require('express');
const Server = express();
const randomBytes = require('random-bytes');
const path = require('path');
const request = require('request');
const helpers = require('./Helpers');
const cors = require('cors');

let cache;

Server.use(cors());

Server.use(express.static('public'));
Server.use(express.urlencoded({ extended: true }));
Server.use(express.json());
const upload = multer();

const pool = new Pool({
    host: process.env.PG_HOST,
    port: process.env.PG_PORT,
    user: process.env.PG_USER,
    password: process.env.PG_PASSWORD,
    database: process.env.PG_DATABASE
});

Server.post('/telemetry', upload.none(), async (req, res) => {
    let requestIP = req.headers['x-forwarded-for'] || req.connection.remoteAddress || req.headers['HTTP_CLIENT_IP'] || req.headers['X-Real-IP'] || req.headers['HTTP_X_FORWARDED_FOR'];
    if (requestIP.substr(0, 7) === "::ffff:") {
        requestIP = requestIP.substr(7)
    }

    const data = req.body;

    try {
        await pool.query(
            `INSERT INTO speedtest_users(
                ip, ispinfo, extra, ua, lang, dl, ul, ping, jitter, log
            ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
            [
                requestIP || null,
                data.ispinfo || null,
                data.extra || null,
                req.headers['user-agent'] || null,
                req.headers['accept-language'] || null,
                data.dl || null,
                data.ul || null,
                data.ping || null,
                data.jitter || null,
                data.log || null
            ]
        );

        res.send({ status: "ok" });
    } catch (err) {
        console.error("Telemetry insert error:", err);
        res.status(500).send({ status: "error" });
    }
});

Server.get('/empty', function (req, res) {
  res.status(200).send('');
});

Server.post('/empty', function (req, res) {
    res.set("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0");
    res.set("Cache-Control", "post-check=0, pre-check=0");
    res.set("Pragma", "no-cache");
    res.status(200).send('');
});

Server.get('/garbage', function (req, res) {
    res.set('Content-Description', 'File Transfer');
    res.set('Content-Type', 'application/octet-stream');
    res.set('Content-Disposition', 'attachment; filename=random.dat');
    res.set('Content-Transfer-Encoding', 'binary');
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
    res.set('Cache-Control', 'post-check=0, pre-check=0', false);
    res.set('Pragma', 'no-cache');
    const requestedSize = (req.query.ckSize || 100);

    const send = () => {
        for (let i = 0; i < requestedSize; i++)
            res.write(cache);
        res.end();
    }

    if (cache) {
        send();
    } else {
        randomBytes(1048576, (error, bytes) => {
            cache = bytes;
            send();
        });
    }

});

Server.get('/getIP', function (req, res) {
    let requestIP = req.headers['x-forwarded-for'] || req.connection.remoteAddress || req.headers['HTTP_CLIENT_IP'] || req.headers['X-Real-IP'] || req.headers['HTTP_X_FORWARDED_FOR'];
    if (requestIP.substr(0, 7) === "::ffff:") {
        requestIP = requestIP.substr(7)
    }
    request('https://ipinfo.io/' + requestIP + '/json', function (err, body, ipData) {
        ipData = JSON.parse(ipData);
        if (err) res.send(requestIP);
        else {
            request('https://ipinfo.io/json', function (err, body, serverData) {
                serverData = JSON.parse(serverData);
                if (err) res.send(`${requestIP} - ${ipData.org}, ${ipData.country}`);
                else if (ipData.loc && serverData.loc) {
                    const d = helpers.calcDistance(ipData.loc.split(','), serverData.loc.split(','));
                    res.send(`${requestIP} - ${ipData.org}, ${ipData.country} (${d}km)`);
                } else {
                    res.send(`${requestIP} - ${ipData.org}, ${ipData.country}`);
                }
            })
        }
    });
});

Server.use(express.static(path.join(__dirname, 'public')));

const HOST = process.argv[2] || '0.0.0.0'
const PORT = process.argv[3] || 3000;
Server.listen(PORT, HOST, function () {
    console.log(`Speedtest Server is up and running on ${PORT}!`);
});

const os = require('os');
const SERVICE = os.hostname() || "unknown"; 
Server.get('/whoami', function (req, res) {
    res.json({
        service: SERVICE
    });
});
